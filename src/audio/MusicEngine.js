import {
  CROSSFADE_DURATION_MS,
  DEFAULT_PREFERRED_VOLUME,
  MODE_PROFILES,
  MUSIC_TRACKS,
} from './musicConfig';

function clamp01(value) {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

/**
 * Single global DJ-style adaptive music engine.
 * Keeps strictly at most two controlled internal audio decks (A & B) solely for
 * smooth 2.6s equal-power crossfades, with zero stray/uncontrolled instances.
 */
class MusicEngine {
  constructor() {
    this.decks = [null, null]; // Fixed A/B pair (max 2 reusable elements ever)
    this.activeDeckIdx = 0;
    this.activeTrackIndex = 0;
    this.mode = 'ambience';
    this.preferredVolume = DEFAULT_PREFERRED_VOLUME;
    this.isMuted = false;
    this.isPlaying = false;
    this.isCrossfading = false;
    this.usingAmbientFallback = false;
    this.autoplayBlocked = false;
    this.statusMessage = null;
    this.currentTime = 0;
    this.duration = 0;
    this.userPausedManually = false;
    this.hasUnlocked = false;
    this.pausedByVisibility = false;

    this.fadeRafId = null;
    this.volumeRampRafId = null;
    this.fallbackCtx = null;
    this.fallbackMaster = null;
    this.fallbackStarted = false;
    this.listeners = new Set();
    this.timeListenerAttachedDeck = null;

    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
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

  getSnapshot() {
    const track = MUSIC_TRACKS[this.activeTrackIndex] || MUSIC_TRACKS[0];
    const profile = MODE_PROFILES[this.mode] || MODE_PROFILES.ambience;
    return {
      tracks: MUSIC_TRACKS,
      currentTrack: track,
      activeTrackIndex: this.activeTrackIndex,
      mode: this.mode,
      modeProfile: profile,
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

  computeTargetVolume(mode = this.mode) {
    if (this.isMuted || this.preferredVolume <= 0.001) return 0;
    const profile = MODE_PROFILES[mode] || MODE_PROFILES.ambience;
    // Scale gently upward when user pushes slider above default ceiling (0.45),
    // and strictly cap at preferredVolume whenever slider is lower.
    const scale = this.preferredVolume > DEFAULT_PREFERRED_VOLUME
      ? this.preferredVolume / DEFAULT_PREFERRED_VOLUME
      : 1;
    const scaled = profile.targetGain * scale;
    return clamp01(Math.min(this.preferredVolume, scaled));
  }

  ensureDeck(deckIdx) {
    if (typeof window === 'undefined') return null;
    if (!this.decks[deckIdx]) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'metadata';
      audio.volume = 0;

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

      audio.addEventListener('ended', () => {
        if (this.activeDeckIdx === deckIdx && !audio.loop) {
          this.nextTrack();
        }
      });

      audio.addEventListener('error', () => {
        if (this.activeDeckIdx === deckIdx) {
          this.statusMessage = 'Track load nahi ho paaya — halki ambient dhun chal rahi hai.';
          this.startAmbientFallback();
          this.emit();
        }
      });

      this.decks[deckIdx] = audio;
    }
    return this.decks[deckIdx];
  }

  attachVisibilityHandler() {
    if (typeof document === 'undefined') return;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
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
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.fallbackCtx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      [196.0, 246.94, 293.66, 392.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.03;
        osc.connect(gain).connect(master);
        osc.start();
      });

      this.fallbackCtx = ctx;
      this.fallbackMaster = master;
      this.fallbackStarted = true;
    }

    this.fallbackCtx.resume().catch(() => {});
    const target = this.computeTargetVolume();
    this.fallbackMaster.gain.cancelScheduledValues(this.fallbackCtx.currentTime);
    this.fallbackMaster.gain.setTargetAtTime(target, this.fallbackCtx.currentTime, 0.8);
    this.usingAmbientFallback = true;
    this.isPlaying = true;
  }

  stopAmbientFallback() {
    if (this.fallbackCtx && this.fallbackMaster) {
      this.fallbackMaster.gain.cancelScheduledValues(this.fallbackCtx.currentTime);
      this.fallbackMaster.gain.setTargetAtTime(0, this.fallbackCtx.currentTime, 0.3);
    }
    this.usingAmbientFallback = false;
  }

  silenceDeck(deckIdx) {
    const deck = this.decks[deckIdx];
    if (!deck) return;
    try {
      deck.pause();
      deck.volume = 0;
    } catch {
      // Safe no-op
    }
  }

  rampActiveVolume(targetVol, durationMs = 1200, onComplete) {
    if (this.volumeRampRafId) {
      cancelAnimationFrame(this.volumeRampRafId);
      this.volumeRampRafId = null;
    }

    if (this.usingAmbientFallback && this.fallbackCtx && this.fallbackMaster) {
      this.fallbackMaster.gain.cancelScheduledValues(this.fallbackCtx.currentTime);
      this.fallbackMaster.gain.setTargetAtTime(targetVol, this.fallbackCtx.currentTime, Math.max(0.15, durationMs / 3000));
      if (onComplete) setTimeout(onComplete, durationMs);
      return;
    }

    const deck = this.decks[this.activeDeckIdx];
    if (!deck) {
      if (onComplete) onComplete();
      return;
    }

    const startVol = clamp01(deck.volume);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, durationMs <= 0 ? 1 : elapsed / durationMs);
      // Smooth ease-in-out sine curve
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
      deck.volume = clamp01(startVol + (targetVol - startVol) * eased);

      if (t < 1) {
        this.volumeRampRafId = requestAnimationFrame(step);
      } else {
        this.volumeRampRafId = null;
        if (onComplete) onComplete();
      }
    };

    this.volumeRampRafId = requestAnimationFrame(step);
  }

  setPreferences({ preferredVolume, isMuted }) {
    if (typeof preferredVolume === 'number') {
      this.preferredVolume = clamp01(preferredVolume);
    }
    if (typeof isMuted === 'boolean') {
      this.isMuted = isMuted;
    }
    if (this.isPlaying) {
      this.rampActiveVolume(this.computeTargetVolume(), 180);
    }
    this.emit();
  }

  setVolume(nextVol) {
    this.preferredVolume = clamp01(nextVol);
    if (this.preferredVolume > 0.005 && this.isMuted) {
      this.isMuted = false;
    }
    if (this.isPlaying) {
      this.rampActiveVolume(this.computeTargetVolume(), 160);
    }
    this.emit();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isPlaying) {
      this.rampActiveVolume(this.computeTargetVolume(), 220);
    }
    this.emit();
  }

  setMode(nextMode, overrideDurationMs) {
    if (!MODE_PROFILES[nextMode]) return;
    if (this.mode === nextMode) return;
    this.mode = nextMode;

    if (this.isPlaying && !this.isCrossfading) {
      const duration = overrideDurationMs ?? MODE_PROFILES[nextMode].fadeDurationMs;
      this.rampActiveVolume(this.computeTargetVolume(nextMode), duration);
    }
    this.emit();
  }

  async unlockAndPlay(trackIndex = this.activeTrackIndex, mode = this.mode) {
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
    deck.volume = 0;

    try {
      await deck.play();
      this.isPlaying = true;
      this.rampActiveVolume(this.computeTargetVolume(this.mode), 1600);
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.isPlaying = false;
        this.statusMessage = 'Browser ne autoplay roka — Play par tap karo.';
      } else {
        this.statusMessage = 'Audio file unavailable — halki ambient dhun chal rahi hai.';
        this.startAmbientFallback();
      }
    }
    this.emit();
  }

  async crossfadeToTrack(targetTrackIndex, targetMode = this.mode, durationMs = CROSSFADE_DURATION_MS) {
    const normalizedIdx = (targetTrackIndex + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;

    // If not yet unlocked or user manually paused, just cue the track metadata cleanly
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

    // Same track already playing -> only glide volume smoothly to the new mode!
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
    incoming.volume = 0;

    try {
      await incoming.play();
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        this.autoplayBlocked = true;
        this.statusMessage = 'Agla gaana chalane ke liye ek baar Play dabao.';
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
    const targetVol = this.computeTargetVolume(this.mode);
    const startOutgoingVol = clamp01(outgoing.volume);
    const hasOutgoingPlaying = !outgoing.paused && startOutgoingVol > 0.005;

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

      // Equal-power crossfade curves: smooth seamless energy handoff with no dip
      const fadeInGain = Math.sin((t * Math.PI) / 2);
      const fadeOutGain = Math.cos((t * Math.PI) / 2);

      incoming.volume = clamp01(targetVol * fadeInGain);
      if (hasOutgoingPlaying) {
        outgoing.volume = clamp01(startOutgoingVol * fadeOutGain);
      }

      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.isCrossfading = false;
        this.silenceDeck(outgoingIdx);
        // If mode changed mid-fade, settle smoothly at the latest target
        incoming.volume = this.computeTargetVolume(this.mode);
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

    this.rampActiveVolume(0, durationMs, () => {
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
      deck.volume = 0;
      await deck.play();
      this.isPlaying = true;
      this.rampActiveVolume(this.computeTargetVolume(this.mode), durationMs);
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
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.silenceDeck(0);
    this.silenceDeck(1);
    if (this.fallbackCtx) {
      this.fallbackCtx.close().catch(() => {});
      this.fallbackCtx = null;
      this.fallbackMaster = null;
    }
  }
}

export const musicEngine = new MusicEngine();
