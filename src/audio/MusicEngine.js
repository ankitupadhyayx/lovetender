import {
  CROSSFADE_DURATION_MS,
  DEFAULT_EQ_PRESET_ID,
  DEFAULT_PREFERRED_VOLUME,
  EQ_PRESETS,
  MODE_PROFILES,
  MUSIC_TRACKS,
} from './musicConfig';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function clamp01(value) {
  return clamp(value, 0, 1);
}

/**
 * Generates a warm, studio-style synthetic impulse response for ConvolverNode reverb.
 * Pink-weighted + softly rolled off highs/lows so vocals never turn muddy or harsh.
 */
function createWarmReverbImpulse(ctx, seconds = 1.45, decay = 2.6) {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Gentle pink noise shaping
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      const pink = (b0 + b1 + b2 + white * 0.14) * 0.28;
      const env = Math.pow(1 - i / length, decay);
      // Soft early-reflection pre-fade (18ms)
      const preFade = Math.min(1, i / (sampleRate * 0.018));
      data[i] = pink * env * preFade;
    }
  }
  return buffer;
}

/**
 * Professional singleton Web Audio API DJ Mastering Engine.
 *
 * Signal Chain (real-time DSP — zero fake UI!):
 *   Deck A/B -> Crossfade Gain A/B -> Pre-Trim Headroom
 *   -> 5-Band Custom EQ (Sub 55Hz, Bass 110Hz, Mud Cut 280Hz, Vocal 2.8kHz, Air 10.5kHz)
 *   -> Mid/Side Stereo Widener (with 180Hz mono-bass protection on Side channel)
 *   -> Warm ConvolverNode Studio Ambience Send (subtle wet blend)
 *   -> Glue Compressor -> Protective Brickwall Limiter
 *   -> Real-Time AnalyserNode -> Master Adaptive Gain -> Destination
 */
class MusicEngine {
  constructor() {
    this.decks = [null, null];
    this.deckSources = [null, null];
    this.deckCrossfadeGains = [null, null];

    // Web Audio DSP graph nodes
    this.audioCtx = null;
    this.dspReady = false;
    this.dspFailed = false;
    this.preTrimNode = null;
    this.eqSub = null;
    this.eqBass = null;
    this.eqMud = null;
    this.eqVocal = null;
    this.eqAir = null;
    this.sideGainNode = null;
    this.reverbWetGain = null;
    this.reverbDryGain = null;
    this.glueCompressor = null;
    this.limiter = null;
    this.analyser = null;
    this.masterGain = null;
    this.frequencyData = null;

    // Fallback synth chord pad (used ONLY if an audio file cannot load)
    this.fallbackOscs = [];
    this.fallbackGain = null;
    this.usingAmbientFallback = false;

    // State
    this.activeDeckIdx = 0;
    this.activeTrackIndex = 0;
    this.mode = 'ambience';
    this.preferredVolume = DEFAULT_PREFERRED_VOLUME;
    this.isMuted = false;
    this.eqPresetId = DEFAULT_EQ_PRESET_ID;
    this.bassTrimDb = 0; // Manual user fine-tune: -3 dB to +6 dB
    this.isPlaying = false;
    this.isCrossfading = false;
    this.autoplayBlocked = false;
    this.statusMessage = null;
    this.currentTime = 0;
    this.duration = 0;
    this.userPausedManually = false;
    this.hasUnlocked = false;
    this.pausedByVisibility = false;
    this.autoplayAttempted = false;

    this.fadeRafId = null;
    this.volumeRampRafId = null;
    this.firstGestureArmed = false;
    this.listeners = new Set();

    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handleFirstGesture = this.handleFirstGesture.bind(this);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  getPreset() {
    return EQ_PRESETS.find((p) => p.id === this.eqPresetId) || EQ_PRESETS[0];
  }

  getSnapshot() {
    const track = MUSIC_TRACKS[this.activeTrackIndex] || MUSIC_TRACKS[0];
    const profile = MODE_PROFILES[this.mode] || MODE_PROFILES.ambience;
    const preset = this.getPreset();
    return {
      tracks: MUSIC_TRACKS,
      eqPresets: EQ_PRESETS,
      currentTrack: track,
      activeTrackIndex: this.activeTrackIndex,
      mode: this.mode,
      modeProfile: profile,
      eqPresetId: this.eqPresetId,
      eqPreset: preset,
      bassTrimDb: this.bassTrimDb,
      dspActive: this.dspReady && !this.dspFailed && !this.usingAmbientFallback,
      effectiveTargetPercent: Math.round(this.computeTargetVolume(this.mode) * 100),
      preferredVolume: this.preferredVolume,
      isMuted: this.isMuted,
      isPlaying: this.isPlaying,
      isCrossfading: this.isCrossfading,
      usingAmbientFallback: this.usingAmbientFallback,
      autoplayBlocked: this.autoplayBlocked,
      statusMessage: this.statusMessage,
      currentTime: this.currentTime,
      duration: this.duration,
      hasUnlocked: this.hasUnlocked,
      userPausedManually: this.userPausedManually,
    };
  }

  /**
   * Reads real FFT frequency bins from Web Audio AnalyserNode for live waveform visuals.
   * Returns normalized array of 0..1 values, or null if analyser is unavailable.
   */
  getFrequencyLevels(barCount = 12) {
    if (!this.analyser || !this.frequencyData || !this.isPlaying || !this.dspReady) {
      return null;
    }
    this.analyser.getByteFrequencyData(this.frequencyData);
    const out = new Array(barCount);
    const binCount = this.frequencyData.length;
    // Focus musical range (skip ultra-empty top Nyquist bins)
    const usableBins = Math.max(barCount, Math.floor(binCount * 0.72));
    const step = usableBins / barCount;

    for (let i = 0; i < barCount; i++) {
      const start = Math.floor(i * step);
      const end = Math.max(start + 1, Math.floor((i + 1) * step));
      let sum = 0;
      for (let b = start; b < end && b < binCount; b++) {
        sum += this.frequencyData[b];
      }
      const avg = sum / (end - start) / 255;
      // Gentle visual curve so quiet reading mode still shows subtle breathing bars
      out[i] = clamp01(Math.pow(avg, 0.78) * 1.15);
    }
    return out;
  }

  computeTargetVolume(mode = this.mode) {
    if (this.isMuted || this.preferredVolume <= 0.001) return 0;
    const profile = MODE_PROFILES[mode] || MODE_PROFILES.ambience;
    const scale =
      this.preferredVolume > DEFAULT_PREFERRED_VOLUME
        ? this.preferredVolume / DEFAULT_PREFERRED_VOLUME
        : 1;
    const scaled = profile.targetGain * scale;
    return clamp01(Math.min(this.preferredVolume, scaled));
  }

  initDspGraph() {
    if (this.dspReady || this.dspFailed || typeof window === 'undefined') return this.dspReady;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      this.dspFailed = true;
      return false;
    }

    try {
      const ctx = new AudioCtx({ latencyHint: 'playback' });
      this.audioCtx = ctx;

      // Input pre-trim headroom prevents distortion before bass/presence boosts
      const preTrim = ctx.createGain();
      preTrim.gain.value = this.getPreset().preTrim;
      this.preTrimNode = preTrim;

      // 5-Band Custom Mastering Equalizer
      const eqSub = ctx.createBiquadFilter();
      eqSub.type = 'lowshelf';
      eqSub.frequency.value = 55;

      const eqBass = ctx.createBiquadFilter();
      eqBass.type = 'peaking';
      eqBass.frequency.value = 110;
      eqBass.Q.value = 0.85;

      const eqMud = ctx.createBiquadFilter();
      eqMud.type = 'peaking';
      eqMud.frequency.value = 280;
      eqMud.Q.value = 1.15;

      const eqVocal = ctx.createBiquadFilter();
      eqVocal.type = 'peaking';
      eqVocal.frequency.value = 2800;
      eqVocal.Q.value = 1.0;

      const eqAir = ctx.createBiquadFilter();
      eqAir.type = 'highshelf';
      eqAir.frequency.value = 10500;

      this.eqSub = eqSub;
      this.eqBass = eqBass;
      this.eqMud = eqMud;
      this.eqVocal = eqVocal;
      this.eqAir = eqAir;

      preTrim.connect(eqSub);
      eqSub.connect(eqBass);
      eqBass.connect(eqMud);
      eqMud.connect(eqVocal);
      eqVocal.connect(eqAir);

      // True Mid/Side Stereo Widener (keeps bass mono-safe under 180 Hz!)
      const splitter = ctx.createChannelSplitter(2);
      const merger = ctx.createChannelMerger(2);

      // Mid = 0.5*(L + R)
      const midSum = ctx.createGain();
      const lToMid = ctx.createGain();
      lToMid.gain.value = 0.5;
      const rToMid = ctx.createGain();
      rToMid.gain.value = 0.5;
      splitter.connect(lToMid, 0);
      splitter.connect(rToMid, 1);
      lToMid.connect(midSum);
      rToMid.connect(midSum);

      // Side = 0.5*(L - R) -> Highpass @ 180Hz (mono bass protection!) -> Width Gain
      const sideSum = ctx.createGain();
      const lToSide = ctx.createGain();
      lToSide.gain.value = 0.5;
      const rToSide = ctx.createGain();
      rToSide.gain.value = -0.5;
      splitter.connect(lToSide, 0);
      splitter.connect(rToSide, 1);
      lToSide.connect(sideSum);
      rToSide.connect(sideSum);

      // True phase-accurate Mid/Side Stereo Widener:
      // Side_out = Side_raw + (stereoWidth - 1) * HighPassed(Side_raw @ 200Hz)
      // Bit-exact flat when stereoWidth === 1.0, mono-safe bass under 200 Hz when widened!
      const sideHighPass = ctx.createBiquadFilter();
      sideHighPass.type = 'highpass';
      sideHighPass.frequency.value = 200;
      sideHighPass.Q.value = 0.707;

      const sideExtraGain = ctx.createGain();
      this.sideGainNode = sideExtraGain;

      const sideCombined = ctx.createGain();
      sideSum.connect(sideCombined);
      sideSum.connect(sideHighPass);
      sideHighPass.connect(sideExtraGain);
      sideExtraGain.connect(sideCombined);

      // Decode back to Stereo: L = M + S, R = M - S
      const sideInvert = ctx.createGain();
      sideInvert.gain.value = -1;
      midSum.connect(merger, 0, 0);
      sideCombined.connect(merger, 0, 0);
      midSum.connect(merger, 0, 1);
      sideCombined.connect(sideInvert);
      sideInvert.connect(merger, 0, 1);

      eqAir.connect(splitter);

      // Subtle Studio Ambience Reverb Send (ConvolverNode)
      const dryGain = ctx.createGain();
      dryGain.gain.value = 1.0;
      this.reverbDryGain = dryGain;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.07;
      this.reverbWetGain = wetGain;

      const reverbPreHpf = ctx.createBiquadFilter();
      reverbPreHpf.type = 'highpass';
      reverbPreHpf.frequency.value = 240;

      const reverbPostLpf = ctx.createBiquadFilter();
      reverbPostLpf.type = 'lowpass';
      reverbPostLpf.frequency.value = 4200;

      const convolver = ctx.createConvolver();
      convolver.buffer = createWarmReverbImpulse(ctx, 1.4, 2.7);

      const mixBus = ctx.createGain();
      merger.connect(dryGain);
      dryGain.connect(mixBus);

      merger.connect(reverbPreHpf);
      reverbPreHpf.connect(convolver);
      convolver.connect(reverbPostLpf);
      reverbPostLpf.connect(wetGain);
      wetGain.connect(mixBus);

      // Gentle Glue Compressor (smooth musical cohesion)
      const glue = ctx.createDynamicsCompressor();
      glue.threshold.value = -16;
      glue.knee.value = 18;
      glue.ratio.value = 2.5;
      glue.attack.value = 0.018;
      glue.release.value = 0.18;
      this.glueCompressor = glue;

      // Protective Brickwall Limiter (prevents any clipping or harsh peaks)
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -1.5;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.09;
      this.limiter = limiter;

      // Real-Time Frequency Analyser for Waveform Bars
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      this.analyser = analyser;
      this.frequencyData = new Uint8Array(analyser.frequencyBinCount);

      // Master Adaptive Volume Gain
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;
      this.masterGain = masterGain;

      mixBus.connect(glue);
      glue.connect(limiter);
      limiter.connect(analyser);
      analyser.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.dspReady = true;
      this.applyEqParameters(false);
      return true;
    } catch {
      this.dspFailed = true;
      this.dspReady = false;
      return false;
    }
  }

  applyEqParameters(smooth = true) {
    if (!this.dspReady || !this.audioCtx) return;
    const preset = this.getPreset();
    const now = this.audioCtx.currentTime;
    const tc = smooth ? 0.08 : 0.001;

    const totalSubDb = clamp(preset.subDb + this.bassTrimDb * 0.75, -6, 9);
    const totalBassDb = clamp(preset.bassDb + this.bassTrimDb * 0.65, -6, 8);
    // Automatically pull headroom down gently when user boosts extra bass so limiter rarely pumps
    const extraTrim = this.bassTrimDb > 0 ? Math.max(0.58, preset.preTrim - this.bassTrimDb * 0.025) : preset.preTrim;

    this.preTrimNode.gain.setTargetAtTime(extraTrim, now, tc);
    this.eqSub.gain.setTargetAtTime(totalSubDb, now, tc);
    this.eqBass.gain.setTargetAtTime(totalBassDb, now, tc);
    this.eqMud.gain.setTargetAtTime(preset.mudDb, now, tc);
    this.eqVocal.gain.setTargetAtTime(preset.vocalDb, now, tc);
    this.eqAir.gain.setTargetAtTime(preset.airDb, now, tc);
    this.sideGainNode.gain.setTargetAtTime(Math.max(0, preset.stereoWidth - 1), now, tc);
    this.reverbWetGain.gain.setTargetAtTime(preset.reverbWet, now, tc);
    this.reverbDryGain.gain.setTargetAtTime(1 - preset.reverbWet * 0.35, now, tc);
  }

  setEqPreset(presetId) {
    if (!EQ_PRESETS.some((p) => p.id === presetId)) return;
    this.eqPresetId = presetId;
    this.applyEqParameters(true);
    this.emit();
  }

  setBassTrimDb(db) {
    this.bassTrimDb = clamp(db, -3, 6);
    this.applyEqParameters(true);
    this.emit();
  }

  ensureDeck(deckIdx) {
    if (typeof window === 'undefined') return null;

    // Attempt initializing DSP graph once before connecting decks
    this.initDspGraph();

    if (!this.decks[deckIdx]) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'metadata';
      audio.setAttribute('playsinline', '');
      // Keep element volume at unity when DSP controls gain via GainNodes!
      audio.volume = this.dspReady ? 1 : 0;

      audio.addEventListener('timeupdate', () => {
        if (this.activeDeckIdx === deckIdx) {
          this.currentTime = audio.currentTime || 0;
          if (Number.isFinite(audio.duration)) this.duration = audio.duration;
          this.emit();
        }
      });

      audio.addEventListener('loadedmetadata', () => {
        if (this.activeDeckIdx === deckIdx && Number.isFinite(audio.duration)) {
          this.duration = audio.duration;
          this.emit();
        }
      });

      audio.addEventListener('error', () => {
        if (this.activeDeckIdx === deckIdx) {
          this.statusMessage = 'Audio file load nahi hua — halki ambient dhun chal rahi hai.';
          this.startAmbientFallback();
          this.emit();
        }
      });

      this.decks[deckIdx] = audio;

      if (this.dspReady && this.audioCtx && !this.deckSources[deckIdx]) {
        try {
          const src = this.audioCtx.createMediaElementSource(audio);
          const cfGain = this.audioCtx.createGain();
          cfGain.gain.value = 0;
          src.connect(cfGain);
          cfGain.connect(this.preTrimNode);
          this.deckSources[deckIdx] = src;
          this.deckCrossfadeGains[deckIdx] = cfGain;
          audio.volume = 1;
        } catch {
          this.dspFailed = true;
          this.dspReady = false;
        }
      }
    }
    return this.decks[deckIdx];
  }

  attachVisibilityHandler() {
    if (typeof document === 'undefined') return;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  armFirstGestureUnlock() {
    if (typeof window === 'undefined' || this.firstGestureArmed || this.hasUnlocked) return;
    this.firstGestureArmed = true;
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evt) => {
      window.addEventListener(evt, this.handleFirstGesture, { capture: true, passive: true });
    });
  }

  disarmFirstGestureUnlock() {
    if (typeof window === 'undefined' || !this.firstGestureArmed) return;
    this.firstGestureArmed = false;
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((evt) => {
      window.removeEventListener(evt, this.handleFirstGesture, { capture: true });
    });
  }

  handleFirstGesture(e) {
    // Ignore explicit clicks directly on audio transport buttons so their own click handler wins cleanly
    if (e?.target?.closest?.('[data-audio-control="pause"], [data-audio-control="play"], [data-audio-control="mute"]')) {
      return;
    }
    this.disarmFirstGestureUnlock();
    if (!this.userPausedManually && (!this.isPlaying || this.audioCtx?.state === 'suspended')) {
      this.unlockAndPlay(this.activeTrackIndex, this.mode);
    }
  }

  /**
   * Attempts immediate autoplay when the website opens.
   * If browser autoplay policy blocks audible playback, automatically arms a one-shot
   * first-interaction listener so playback begins seamlessly on the very first tap anywhere.
   */
  async attemptAutoplay() {
    if (this.autoplayAttempted || this.userPausedManually || this.isPlaying) return;
    this.autoplayAttempted = true;
    this.attachVisibilityHandler();

    const track = MUSIC_TRACKS[this.activeTrackIndex] || MUSIC_TRACKS[0];
    const deck = this.ensureDeck(this.activeDeckIdx);
    if (!deck) return;

    if (!deck.src.endsWith(track.src)) {
      deck.src = track.src;
    }

    try {
      if (this.dspReady && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }
        if (this.audioCtx.state === 'suspended') {
          throw new DOMException('AudioContext suspended', 'NotAllowedError');
        }
        this.deckCrossfadeGains[this.activeDeckIdx].gain.setValueAtTime(1, this.audioCtx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        deck.volume = 0;
      }

      await deck.play();
      this.hasUnlocked = true;
      this.isPlaying = true;
      this.autoplayBlocked = false;
      this.statusMessage = null;
      this.rampMasterVolume(this.computeTargetVolume(this.mode), 1800);
      this.emit();
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.isPlaying = false;
        this.statusMessage = 'Screen par kahin bhi tap karo — cinematic music apne aap shuru hoga.';
        this.armFirstGestureUnlock();
      } else {
        this.statusMessage = 'Track load nahi hua — halki ambient dhun ready hai.';
        this.armFirstGestureUnlock();
      }
      this.emit();
    }
  }

  handleVisibilityChange() {
    if (document.hidden) {
      if (this.isPlaying) {
        this.pausedByVisibility = true;
        this.fadeOutAndPauseInternal(550);
      }
    } else if (this.pausedByVisibility && !this.userPausedManually) {
      this.pausedByVisibility = false;
      this.resumeInternal(900);
    }
  }

  cancelFadeJobs() {
    if (this.fadeRafId) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
    if (this.volumeRampRafId) {
      cancelAnimationFrame(this.volumeRampRafId);
      this.volumeRampRafId = null;
    }
    this.isCrossfading = false;
  }

  startAmbientFallback() {
    if (!this.dspReady || !this.audioCtx) return;
    if (this.fallbackOscs.length === 0) {
      const fbGain = this.audioCtx.createGain();
      fbGain.gain.value = 0;
      fbGain.connect(this.preTrimNode);
      this.fallbackGain = fbGain;

      [196.0, 246.94, 293.66, 392.0].forEach((freq) => {
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = 0.035;
        osc.connect(g).connect(fbGain);
        osc.start();
        this.fallbackOscs.push(osc);
      });
    }
    this.audioCtx.resume().catch(() => {});
    this.fallbackGain.gain.setTargetAtTime(0.85, this.audioCtx.currentTime, 0.5);
    this.usingAmbientFallback = true;
    this.isPlaying = true;
    this.rampMasterVolume(this.computeTargetVolume(this.mode), 1100);
  }

  stopAmbientFallback() {
    if (this.fallbackGain && this.audioCtx) {
      this.fallbackGain.gain.setTargetAtTime(0, this.audioCtx.currentTime, 0.25);
    }
    this.usingAmbientFallback = false;
  }

  silenceDeck(deckIdx) {
    const deck = this.decks[deckIdx];
    if (!deck) return;
    try {
      deck.pause();
      if (this.dspReady && this.deckCrossfadeGains[deckIdx] && this.audioCtx) {
        this.deckCrossfadeGains[deckIdx].gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        deck.volume = 0;
      }
    } catch {
      // Safe no-op
    }
  }

  rampMasterVolume(targetVol, durationMs = 1200, onComplete) {
    if (this.volumeRampRafId) {
      cancelAnimationFrame(this.volumeRampRafId);
      this.volumeRampRafId = null;
    }

    const useMasterNode = this.dspReady && this.masterGain && this.audioCtx;
    const deck = this.decks[this.activeDeckIdx];
    if (!useMasterNode && !deck) {
      if (onComplete) onComplete();
      return;
    }

    const startVol = useMasterNode ? clamp01(this.masterGain.gain.value) : clamp01(deck.volume);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, durationMs <= 0 ? 1 : elapsed / durationMs);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      const nextVal = clamp01(startVol + (targetVol - startVol) * eased);

      if (useMasterNode) {
        this.masterGain.gain.setValueAtTime(nextVal, this.audioCtx.currentTime);
      } else if (deck) {
        deck.volume = nextVal;
      }

      if (t < 1) {
        this.volumeRampRafId = requestAnimationFrame(step);
      } else {
        this.volumeRampRafId = null;
        if (onComplete) onComplete();
      }
    };

    this.volumeRampRafId = requestAnimationFrame(step);
  }

  setPreferences({ preferredVolume, isMuted, eqPresetId, bassTrimDb }) {
    if (typeof preferredVolume === 'number') {
      this.preferredVolume = clamp01(preferredVolume);
    }
    if (typeof isMuted === 'boolean') {
      this.isMuted = isMuted;
    }
    if (eqPresetId && EQ_PRESETS.some((p) => p.id === eqPresetId)) {
      this.eqPresetId = eqPresetId;
    }
    if (typeof bassTrimDb === 'number') {
      this.bassTrimDb = clamp(bassTrimDb, -3, 6);
    }
    if (this.dspReady) {
      this.applyEqParameters(false);
    }
    if (this.isPlaying) {
      this.rampMasterVolume(this.computeTargetVolume(), 180);
    }
    this.emit();
  }

  setVolume(nextVol) {
    this.preferredVolume = clamp01(nextVol);
    if (this.preferredVolume > 0.005 && this.isMuted) {
      this.isMuted = false;
    }
    if (this.isPlaying) {
      this.rampMasterVolume(this.computeTargetVolume(), 160);
    }
    this.emit();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isPlaying) {
      this.rampMasterVolume(this.computeTargetVolume(), 220);
    }
    this.emit();
  }

  setMode(nextMode, overrideDurationMs) {
    if (!MODE_PROFILES[nextMode]) return;
    if (this.mode === nextMode) return;
    this.mode = nextMode;

    if (this.isPlaying && !this.isCrossfading) {
      const duration = overrideDurationMs ?? MODE_PROFILES[nextMode].fadeDurationMs;
      this.rampMasterVolume(this.computeTargetVolume(nextMode), duration);
    }
    this.emit();
  }

  async unlockAndPlay(trackIndex = this.activeTrackIndex, mode = this.mode) {
    this.disarmFirstGestureUnlock();
    this.attachVisibilityHandler();
    this.hasUnlocked = true;
    this.userPausedManually = false;
    this.pausedByVisibility = false;
    this.autoplayBlocked = false;
    this.statusMessage = null;
    this.mode = MODE_PROFILES[mode] ? mode : 'ambience';

    const nextIdx = (trackIndex + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const track = MUSIC_TRACKS[nextIdx];
    this.activeTrackIndex = nextIdx;

    this.cancelFadeJobs();
    this.stopAmbientFallback();

    const deck = this.ensureDeck(this.activeDeckIdx);
    const otherIdx = 1 - this.activeDeckIdx;
    this.silenceDeck(otherIdx);

    if (!deck.src.endsWith(track.src)) {
      deck.src = track.src;
      this.currentTime = 0;
      this.duration = 0;
    }

    try {
      if (this.dspReady && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }
        this.deckCrossfadeGains[this.activeDeckIdx].gain.setValueAtTime(1, this.audioCtx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        deck.volume = 0;
      }

      await deck.play();
      this.isPlaying = true;
      this.rampMasterVolume(this.computeTargetVolume(this.mode), 1500);
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.isPlaying = false;
        this.statusMessage = 'Play karne ke liye ek baar screen par tap karo.';
        this.armFirstGestureUnlock();
      } else {
        this.statusMessage = 'Audio load nahi hua — halki ambient dhun chal rahi hai.';
        this.startAmbientFallback();
      }
    }
    this.emit();
  }

  async crossfadeToTrack(targetTrackIndex, targetMode = this.mode, durationMs = CROSSFADE_DURATION_MS) {
    const normalizedIdx = (targetTrackIndex + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;

    if (!this.hasUnlocked || this.userPausedManually) {
      if (normalizedIdx !== this.activeTrackIndex) {
        this.activeTrackIndex = normalizedIdx;
        this.currentTime = 0;
        this.duration = 0;
      }
      this.mode = MODE_PROFILES[targetMode] ? targetMode : this.mode;
      this.emit();
      return;
    }

    if (normalizedIdx === this.activeTrackIndex && this.isPlaying && !this.usingAmbientFallback) {
      this.setMode(targetMode);
      return;
    }

    const nextTrack = MUSIC_TRACKS[normalizedIdx];
    this.cancelFadeJobs();
    this.stopAmbientFallback();
    this.statusMessage = null;
    this.autoplayBlocked = false;

    const outgoingIdx = this.activeDeckIdx;
    const incomingIdx = 1 - outgoingIdx;
    const outgoing = this.ensureDeck(outgoingIdx);
    const incoming = this.ensureDeck(incomingIdx);

    if (!incoming.src.endsWith(nextTrack.src)) {
      incoming.src = nextTrack.src;
      incoming.currentTime = 0;
    }

    const useDsp = this.dspReady && this.audioCtx && this.deckCrossfadeGains[incomingIdx];

    try {
      if (useDsp) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }
        this.deckCrossfadeGains[incomingIdx].gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        incoming.volume = 0;
      }
      await incoming.play();
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.statusMessage = 'Agla gaana chalane ke liye ek baar tap karo.';
        this.emit();
        return;
      }
      this.statusMessage = 'Track load nahi hua — halki ambient dhun chal rahi hai.';
      this.startAmbientFallback();
      this.activeTrackIndex = normalizedIdx;
      this.emit();
      return;
    }

    this.mode = MODE_PROFILES[targetMode] ? targetMode : this.mode;
    const targetMasterVol = this.computeTargetVolume(this.mode);
    const startMasterVol = useDsp ? clamp01(this.masterGain.gain.value) : clamp01(outgoing.volume);
    const startOutgoingDeckGain = useDsp && this.deckCrossfadeGains[outgoingIdx]
      ? clamp01(this.deckCrossfadeGains[outgoingIdx].gain.value)
      : startMasterVol;
    const hasOutgoingPlaying = !outgoing.paused && startOutgoingDeckGain > 0.005;

    this.activeDeckIdx = incomingIdx;
    this.activeTrackIndex = normalizedIdx;
    this.currentTime = incoming.currentTime || 0;
    this.duration = Number.isFinite(incoming.duration) ? incoming.duration : 0;
    this.isPlaying = true;
    this.isCrossfading = true;
    this.emit();

    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, durationMs <= 0 ? 1 : elapsed / durationMs);

      // True Equal-Power DJ Crossfade Curves (zero mid-fade dip!)
      const fadeInGain = Math.sin((t * Math.PI) / 2);
      const fadeOutGain = Math.cos((t * Math.PI) / 2);

      if (useDsp) {
        this.deckCrossfadeGains[incomingIdx].gain.setValueAtTime(fadeInGain, this.audioCtx.currentTime);
        if (hasOutgoingPlaying && this.deckCrossfadeGains[outgoingIdx]) {
          this.deckCrossfadeGains[outgoingIdx].gain.setValueAtTime(
            startOutgoingDeckGain * fadeOutGain,
            this.audioCtx.currentTime
          );
        }
        // Glide master volume smoothly into the incoming mode target simultaneously
        const blendedMaster = startMasterVol + (targetMasterVol - startMasterVol) * t;
        this.masterGain.gain.setValueAtTime(clamp01(blendedMaster), this.audioCtx.currentTime);
      } else {
        incoming.volume = clamp01(targetMasterVol * fadeInGain);
        if (hasOutgoingPlaying) {
          outgoing.volume = clamp01(startOutgoingDeckGain * fadeOutGain);
        }
      }

      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.isCrossfading = false;
        this.silenceDeck(outgoingIdx);
        if (useDsp) {
          this.deckCrossfadeGains[incomingIdx].gain.setValueAtTime(1, this.audioCtx.currentTime);
          this.masterGain.gain.setValueAtTime(this.computeTargetVolume(this.mode), this.audioCtx.currentTime);
        } else {
          incoming.volume = this.computeTargetVolume(this.mode);
        }
        this.emit();
      }
    };

    this.fadeRafId = requestAnimationFrame(step);
  }

  fadeOutAndPauseInternal(durationMs = 500) {
    this.cancelFadeJobs();
    if (this.usingAmbientFallback) {
      this.stopAmbientFallback();
      this.isPlaying = false;
      this.emit();
      return;
    }

    const deck = this.decks[this.activeDeckIdx];
    if (!deck) {
      this.isPlaying = false;
      this.emit();
      return;
    }

    this.rampMasterVolume(0, durationMs, () => {
      try {
        deck.pause();
      } catch {
        // Safe no-op
      }
      this.isPlaying = false;
      this.emit();
    });
  }

  async resumeInternal(durationMs = 900) {
    this.cancelFadeJobs();
    this.statusMessage = null;
    this.autoplayBlocked = false;

    if (this.usingAmbientFallback) {
      this.startAmbientFallback();
      this.emit();
      return;
    }

    const deck = this.ensureDeck(this.activeDeckIdx);
    const track = MUSIC_TRACKS[this.activeTrackIndex];
    if (!deck.src.endsWith(track.src)) {
      deck.src = track.src;
    }

    try {
      if (this.dspReady && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }
        this.deckCrossfadeGains[this.activeDeckIdx].gain.setValueAtTime(1, this.audioCtx.currentTime);
        this.masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
      } else {
        deck.volume = 0;
      }
      await deck.play();
      this.isPlaying = true;
      this.rampMasterVolume(this.computeTargetVolume(this.mode), durationMs);
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.isPlaying = false;
        this.statusMessage = 'Wapas resume karne ke liye Play tap karo.';
      } else {
        this.startAmbientFallback();
      }
    }
    this.emit();
  }

  togglePlay() {
    this.attachVisibilityHandler();
    if (this.isPlaying) {
      this.userPausedManually = true;
      this.pausedByVisibility = false;
      this.disarmFirstGestureUnlock();
      this.fadeOutAndPauseInternal(550);
    } else if (!this.hasUnlocked) {
      this.unlockAndPlay(this.activeTrackIndex, this.mode);
    } else {
      this.userPausedManually = false;
      this.pausedByVisibility = false;
      this.resumeInternal(900);
    }
  }

  selectTrack(index) {
    if (!this.hasUnlocked || this.userPausedManually) {
      this.unlockAndPlay(index, this.mode);
    } else {
      this.crossfadeToTrack(index, this.mode, CROSSFADE_DURATION_MS);
    }
  }

  nextTrack() {
    this.selectTrack((this.activeTrackIndex + 1) % MUSIC_TRACKS.length);
  }

  prevTrack() {
    this.selectTrack((this.activeTrackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
  }

  seekTo(seconds) {
    if (this.usingAmbientFallback) return;
    const deck = this.decks[this.activeDeckIdx];
    if (!deck || !Number.isFinite(seconds)) return;
    const max = Number.isFinite(deck.duration) ? deck.duration : 0;
    const target = Math.max(0, Math.min(max || seconds, seconds));
    try {
      deck.currentTime = target;
      this.currentTime = target;
      this.emit();
    } catch {
      // Safe no-op before metadata ready
    }
  }

  destroy() {
    this.cancelFadeJobs();
    this.disarmFirstGestureUnlock();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.silenceDeck(0);
    this.silenceDeck(1);
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}

export const musicEngine = new MusicEngine();
