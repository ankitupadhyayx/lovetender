import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls, useMotionValue, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import ResponsivePhoto from '../ui/ResponsivePhoto';

const POS_STORAGE_KEY = 'a_little_journey_player_pos_v1';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function loadSavedOffset() {
  try {
    const raw = localStorage.getItem(POS_STORAGE_KEY);
    if (!raw) return { x: 0, y: 0 };
    const parsed = JSON.parse(raw);
    return {
      x: Number.isFinite(parsed.x) ? parsed.x : 0,
      y: Number.isFinite(parsed.y) ? parsed.y : 0,
    };
  } catch {
    return { x: 0, y: 0 };
  }
}

/**
 * Live Web Audio API AnalyserNode Waveform.
 * Reads real-time FFT frequency bins directly from the DSP chain when active.
 */
function LiveWaveformBars({ isPlaying, dspActive, getFrequencyLevels, compact = false }) {
  const prefersReduced = useReducedMotion();
  const barCount = compact ? 5 : 14;
  const barRefs = useRef([]);

  useEffect(() => {
    let rafId = 0;

    const update = (time) => {
      const levels = isPlaying && dspActive && !prefersReduced
        ? getFrequencyLevels(barCount)
        : null;

      for (let i = 0; i < barCount; i++) {
        const el = barRefs.current[i];
        if (!el) continue;

        let pct = 20;
        if (levels && levels[i] !== undefined) {
          pct = Math.max(18, Math.min(100, Math.round(levels[i] * 100)));
        } else if (isPlaying && !prefersReduced) {
          // Only used when falling back to non-DSP direct playback
          pct = Math.round(30 + 50 * Math.abs(Math.sin(time * 0.004 + i * 0.7)));
        }
        el.style.height = `${pct}%`;
      }

      if (isPlaying && !prefersReduced) {
        rafId = requestAnimationFrame(update);
      }
    };

    update(0);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [barCount, dspActive, getFrequencyLevels, isPlaying, prefersReduced]);

  return (
    <div
      className={`flex items-center ${compact ? 'h-4 gap-[2px]' : 'h-7 gap-[3px]'}`}
      aria-hidden="true"
    >
      {Array.from({ length: barCount }, (_, idx) => (
        <span
          key={idx}
          ref={(node) => {
            barRefs.current[idx] = node;
          }}
          style={{ height: '20%' }}
          className={`w-[2.5px] rounded-full transition-[height] duration-75 ${
            isPlaying
              ? 'bg-gradient-to-t from-[#632D3B] via-[#D9A5A5] to-[#D8BC91]'
              : 'bg-[#D8BC91]/45'
          }`}
        />
      ))}
    </div>
  );
}

export default function FloatingMusicPlayer() {
  const {
    tracks,
    eqPresets,
    currentTrack,
    activeTrackIndex,
    modeProfile,
    eqPresetId,
    eqPreset,
    bassTrimDb,
    dspActive,
    effectiveTargetPercent,
    preferredVolume,
    isMuted,
    isPlaying,
    isCrossfading,
    usingAmbientFallback,
    statusMessage,
    currentTime,
    duration,
    playerExpanded,
    setPlayerExpanded,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleMute,
    setEqPreset,
    setBassTrimDb,
    getFrequencyLevels,
  } = useAudio();

  const boundsRef = useRef(null);
  const playerRef = useRef(null);
  const dragControls = useDragControls();
  const [dragging, setDragging] = useState(false);

  const initialOffset = useMemo(() => loadSavedOffset(), []);
  const dragX = useMotionValue(initialOffset.x);
  const dragY = useMotionValue(initialOffset.y);

  const clampIntoViewport = () => {
    const el = playerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = 12;
    let dx = 0;
    let dy = 0;
    if (rect.left < pad) dx = pad - rect.left;
    if (rect.right > window.innerWidth - pad) dx = window.innerWidth - pad - rect.right;
    if (rect.top < 72) dy = 72 - rect.top;
    if (rect.bottom > window.innerHeight - pad) dy = window.innerHeight - pad - rect.bottom;
    if (dx !== 0 || dy !== 0) {
      const nextX = dragX.get() + dx;
      const nextY = dragY.get() + dy;
      dragX.set(nextX);
      dragY.set(nextY);
      try {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify({ x: nextX, y: nextY }));
      } catch {
        // Ignore storage errors
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(clampIntoViewport, 120);
    window.addEventListener('resize', clampIntoViewport, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', clampIntoViewport);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerExpanded]);

  const handleDragEnd = () => {
    setDragging(false);
    try {
      localStorage.setItem(
        POS_STORAGE_KEY,
        JSON.stringify({ x: Math.round(dragX.get()), y: Math.round(dragY.get()) })
      );
    } catch {
      // Ignore storage errors
    }
    clampIntoViewport();
  };

  const resetPosition = () => {
    dragX.set(0);
    dragY.set(0);
    try {
      localStorage.removeItem(POS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {/* Full-viewport drag bounds kept below top navigation */}
      <div
        ref={boundsRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-3 top-20 bottom-3 z-[59] sm:inset-x-6 sm:bottom-6"
      />

      <motion.aside
        ref={playerRef}
        aria-label="Premium DJ adaptive music player — draggable"
        drag
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={boundsRef}
        dragMomentum={false}
        dragElastic={0.08}
        style={{ x: dragX, y: dragY }}
        onDragStart={() => setDragging(true)}
        onDragEnd={handleDragEnd}
        className={`fixed bottom-14 left-3 z-[60] max-w-[calc(100vw-24px)] sm:bottom-6 sm:left-6 ${
          dragging ? 'cursor-grabbing' : ''
        }`}
      >
        <AnimatePresence mode="wait">
          {!playerExpanded ? (
            /* Compact Draggable Pill (default bottom-left, clear of Netlify badge) */
            <motion.div
              key="mini-player"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-auto max-w-[330px] items-center gap-2 rounded-full border border-[#D8BC91]/65 bg-[#29252A]/92 p-1.5 pr-2 text-[#FFF8F0] shadow-[0_18px_40px_-14px_rgba(25,18,22,0.68)] backdrop-blur-xl sm:min-w-[300px]"
            >
              <button
                type="button"
                onPointerDown={(e) => dragControls.start(e)}
                onDoubleClick={resetPosition}
                title="Drag karke kahin bhi rakho (double-click to reset)"
                aria-label="Music player ko drag karke move karo"
                className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-[#D8BC91]/70 transition-colors hover:bg-[#FFF8F0]/10 hover:text-[#D8BC91] active:cursor-grabbing"
              >
                <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setPlayerExpanded(true)}
                aria-label="Full DJ music player kholo"
                className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D8BC91]/55 bg-[#3A2C31]"
              >
                <ResponsivePhoto
                  media={currentTrack.coverMedia}
                  sizes="48px"
                  imgClassName={isPlaying ? 'scale-105' : ''}
                />
                {isPlaying && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-[#D8BC91]/55 ring-offset-1 ring-offset-[#29252A]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPlayerExpanded(true)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="truncate font-serif text-sm font-semibold leading-tight text-[#FFF8F0]">
                  {usingAmbientFallback ? 'Ambient Dhun' : currentTrack.title}
                </div>
                <div className="truncate text-[10px] tracking-wide text-[#D8BC91]/90">
                  {isCrossfading
                    ? 'DJ Crossfade…'
                    : isPlaying
                      ? `${dspActive ? eqPreset.shortLabel : 'Direct'} · ${effectiveTargetPercent}%`
                      : currentTrack.artist}
                </div>
              </button>

              <LiveWaveformBars
                isPlaying={isPlaying}
                dspActive={dspActive}
                getFrequencyLevels={getFrequencyLevels}
                compact
              />

              <button
                type="button"
                data-audio-control={isPlaying ? 'pause' : 'play'}
                onClick={togglePlay}
                aria-pressed={isPlaying}
                aria-label={isPlaying ? 'Music pause karo' : 'Music play karo'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF8F0] text-[#29252A] shadow-xs transition-colors hover:bg-[#D8BC91]"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPlayerExpanded(true)}
                aria-label="Player expand karo"
                className="flex h-8 w-7 shrink-0 items-center justify-center rounded-full text-[#FFF8F0]/75 transition-colors hover:bg-[#FFF8F0]/10 hover:text-[#FFF8F0]"
              >
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          ) : (
            /* Expanded Premium Cinematic DJ Audio Console */
            <motion.div
              key="full-player"
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[calc(100vh-92px)] w-[min(370px,calc(100vw-24px))] overflow-y-auto rounded-3xl border border-[#D8BC91]/60 bg-[#29252A]/95 text-[#FFF8F0] shadow-[0_28px_60px_-18px_rgba(18,12,16,0.8)] backdrop-blur-2xl"
            >
              {/* Draggable Header Bar */}
              <div
                onPointerDown={(e) => {
                  if (e.target.closest('button')) return;
                  dragControls.start(e);
                }}
                onDoubleClick={resetPosition}
                title="Drag karke kahin bhi move karo (double-click to reset)"
                className="sticky top-0 z-10 flex cursor-grab touch-none items-center justify-between border-b border-[#FFF8F0]/10 bg-[#29252A]/95 px-4 pt-3.5 pb-2.5 select-none active:cursor-grabbing"
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="h-3.5 w-3.5 text-[#D8BC91]/65" aria-hidden="true" />
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPlaying ? 'bg-[#D8BC91] animate-pulse' : 'bg-[#FFF8F0]/35'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-[#D8BC91] uppercase">
                    {isCrossfading
                      ? 'DJ Crossfade'
                      : `${modeProfile.label} · ${effectiveTargetPercent}%`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Honest DSP Processing Status Badge */}
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                      dspActive
                        ? 'border border-[#D8BC91]/45 bg-[#D8BC91]/15 text-[#D8BC91]'
                        : 'border border-[#FFF8F0]/20 bg-[#FFF8F0]/8 text-[#FFF8F0]/60'
                    }`}
                    title={
                      dspActive
                        ? '5-band EQ, M/S stereo widener, warm reverb, compressor & limiter actively processing'
                        : 'Direct playback mode (Web Audio DSP initializing on first interaction)'
                    }
                  >
                    {dspActive ? 'DSP Active' : 'Direct'}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPlayerExpanded(false)}
                    aria-label="Player minimize karo"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#FFF8F0]/75 transition-colors hover:bg-[#FFF8F0]/10 hover:text-[#FFF8F0]"
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4">
                {/* Album Art + Track Details + Real FFT Waveform */}
                <div className="flex items-center gap-3.5">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#D8BC91]/55 bg-[#3A2C31] shadow-md">
                    <ResponsivePhoto media={currentTrack.coverMedia} sizes="80px" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#29252A]/40 via-transparent to-transparent"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate font-serif text-xl font-semibold leading-tight text-[#FFF8F0]">
                      {usingAmbientFallback ? 'Ambient Chord Pad' : currentTrack.title}
                    </div>
                    <div className="truncate text-xs text-[#D9A5A5]">
                      {usingAmbientFallback ? 'Fallback Safe Audio' : currentTrack.artist}
                    </div>
                    <div className="mt-2">
                      <LiveWaveformBars
                        isPlaying={isPlaying}
                        dspActive={dspActive}
                        getFrequencyLevels={getFrequencyLevels}
                      />
                    </div>
                  </div>
                </div>

                {/* Status / Autoplay / Error Banner */}
                {statusMessage && (
                  <p
                    role="status"
                    className="mt-3 rounded-xl border border-[#D8BC91]/35 bg-[#632D3B]/45 px-3 py-1.5 text-[11px] leading-snug text-[#FFF8F0]/90"
                  >
                    {statusMessage}
                  </p>
                )}

                {/* Progress Bar */}
                <div className="mt-4">
                  <input
                    type="range"
                    min={0}
                    max={duration > 0 ? duration : 100}
                    step={0.5}
                    value={duration > 0 ? Math.min(duration, currentTime) : 0}
                    disabled={usingAmbientFallback || duration <= 0}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    aria-label="Track progress seek bar"
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#FFF8F0]/18 accent-[#D8BC91] disabled:cursor-not-allowed disabled:opacity-45"
                    style={{
                      background: `linear-gradient(to right, #D8BC91 0%, #D9A5A5 ${progressPct}%, rgba(255,248,240,0.18) ${progressPct}%)`,
                    }}
                  />
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#FFF8F0]/60">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
                  </div>
                </div>

                {/* Transport & Volume Controls */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Pichhla gaana"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF8F0]/15 text-[#FFF8F0]/85 transition-colors hover:border-[#D8BC91]/55 hover:text-[#D8BC91]"
                    >
                      <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-audio-control={isPlaying ? 'pause' : 'play'}
                      onClick={togglePlay}
                      aria-pressed={isPlaying}
                      aria-label={isPlaying ? 'Pause karo' : 'Play karo'}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF8F0] text-[#29252A] shadow-md transition-all hover:bg-[#D8BC91]"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Agla gaana"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FFF8F0]/15 text-[#FFF8F0]/85 transition-colors hover:border-[#D8BC91]/55 hover:text-[#D8BC91]"
                    >
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-[#FFF8F0]/12 bg-[#FFF8F0]/6 px-2.5 py-1.5">
                    <button
                      type="button"
                      data-audio-control="mute"
                      onClick={toggleMute}
                      aria-pressed={isMuted}
                      aria-label={isMuted ? 'Unmute karo' : 'Mute karo'}
                      className="text-[#FFF8F0]/85 transition-colors hover:text-[#D8BC91]"
                    >
                      {isMuted || preferredVolume <= 0.005 ? (
                        <VolumeX className="h-4 w-4 text-[#D9A5A5]" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : preferredVolume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      aria-label="Preferred maximum volume"
                      className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-[#FFF8F0]/20 accent-[#D8BC91]"
                    />
                    <span className="w-7 text-right font-mono text-[10px] text-[#FFF8F0]/70">
                      {isMuted ? '0%' : `${Math.round(preferredVolume * 100)}%`}
                    </span>
                  </div>
                </div>

                {/* Real Web Audio Mastering EQ Presets & Bass Trim */}
                <div className="mt-4 rounded-2xl border border-[#FFF8F0]/10 bg-[#FFF8F0]/4 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#D8BC91] uppercase">
                      <Sliders className="h-3 w-3" aria-hidden="true" />
                      <span>Studio EQ · {eqPreset.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[#FFF8F0]/60">
                      Width {Math.round(eqPreset.stereoWidth * 100)}%
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Equalizer preset">
                    {eqPresets.map((preset) => {
                      const active = preset.id === eqPresetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setEqPreset(preset.id)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                            active
                              ? 'bg-[#D8BC91] text-[#29252A]'
                              : 'border border-[#FFF8F0]/14 bg-[#FFF8F0]/5 text-[#FFF8F0]/75 hover:border-[#D8BC91]/45 hover:text-[#FFF8F0]'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  {/* Manual Sub/Bass Trim (-3 dB to +6 dB) */}
                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="w-16 shrink-0 text-[10px] text-[#FFF8F0]/70">
                      Bass Trim
                    </span>
                    <input
                      type="range"
                      min={-3}
                      max={6}
                      step={0.5}
                      value={bassTrimDb}
                      onChange={(e) => setBassTrimDb(Number(e.target.value))}
                      aria-label="Manual deep bass boost trim in decibels"
                      className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-[#FFF8F0]/18 accent-[#D9A5A5]"
                    />
                    <span className="w-10 text-right font-mono text-[10px] text-[#D9A5A5]">
                      {bassTrimDb > 0 ? `+${bassTrimDb}` : bassTrimDb} dB
                    </span>
                  </div>
                </div>

                {/* 4-Track Queue (includes Gerua!) */}
                <div className="mt-3.5 space-y-1 border-t border-[#FFF8F0]/10 pt-3">
                  {tracks.map((track, idx) => {
                    const selected = idx === activeTrackIndex;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => selectTrack(idx)}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-[#632D3B]/65 text-[#FFF8F0]'
                            : 'text-[#FFF8F0]/70 hover:bg-[#FFF8F0]/8 hover:text-[#FFF8F0]'
                        }`}
                      >
                        <span className="truncate font-medium">
                          {idx + 1}. {track.title}
                        </span>
                        <span className="ml-2 shrink-0 text-[10px] text-[#D8BC91]/85">
                          {selected && isPlaying ? 'Chal raha hai' : track.mood}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-2.5 text-center text-[10px] text-[#FFF8F0]/45">
                  Handle se drag karke kahin bhi rakh sakti ho · Double-click reset
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
