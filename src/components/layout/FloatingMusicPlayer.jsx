import { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';
import ResponsivePhoto from '../ui/ResponsivePhoto';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const WAVEFORM_HEIGHTS = [38, 72, 54, 92, 65, 84, 48, 96, 62, 78, 44, 68];

function WaveformBars({ isPlaying, compact = false }) {
  const prefersReduced = useReducedMotion();
  const heights = useMemo(
    () => (compact ? WAVEFORM_HEIGHTS.slice(0, 5) : WAVEFORM_HEIGHTS),
    [compact]
  );

  return (
    <div
      className={`flex items-center ${compact ? 'h-4 gap-[2px]' : 'h-7 gap-[3px]'}`}
      aria-hidden="true"
    >
      {heights.map((basePct, idx) => (
        <motion.span
          key={idx}
          animate={
            isPlaying && !prefersReduced
              ? {
                  height: [
                    `${Math.max(22, basePct * 0.4)}%`,
                    `${basePct}%`,
                    `${Math.max(20, basePct * 0.35)}%`,
                    `${Math.min(100, basePct * 0.85)}%`,
                    `${Math.max(22, basePct * 0.4)}%`,
                  ],
                }
              : { height: `${isPlaying ? basePct * 0.7 : 22}%` }
          }
          transition={
            isPlaying && !prefersReduced
              ? {
                  duration: 1.05 + (idx % 4) * 0.22,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: idx * 0.06,
                }
              : { duration: 0.3 }
          }
          className={`w-[2.5px] rounded-full ${
            isPlaying ? 'bg-gradient-to-t from-[#632D3B] via-[#D9A5A5] to-[#D8BC91]' : 'bg-[#D8BC91]/55'
          }`}
        />
      ))}
    </div>
  );
}

export default function FloatingMusicPlayer() {
  const {
    tracks,
    currentTrack,
    activeTrackIndex,
    modeProfile,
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
  } = useAudio();

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <aside
      aria-label="Adaptive music player"
      className="fixed right-3 bottom-3 left-3 z-[60] flex justify-end sm:right-6 sm:bottom-6 sm:left-auto"
    >
      <AnimatePresence mode="wait">
        {!playerExpanded ? (
          /* Compact Sleek Floating Pill (mobile & desktop friendly) */
          <motion.div
            key="mini-player"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full max-w-[330px] items-center gap-2.5 rounded-full border border-[#D8BC91]/65 bg-[#29252A]/90 p-1.5 pr-2.5 text-[#FFF8F0] shadow-[0_18px_40px_-14px_rgba(25,18,22,0.65)] backdrop-blur-xl sm:w-auto sm:min-w-[290px]"
          >
            {/* Album Art Thumbnail */}
            <button
              type="button"
              onClick={() => setPlayerExpanded(true)}
              aria-label="Full music player kholo"
              className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#D8BC91]/55 bg-[#3A2C31]"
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

            {/* Track Info */}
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
                  ? 'Crossfading…'
                  : isPlaying
                    ? `${modeProfile.label} · ${effectiveTargetPercent}%`
                    : currentTrack.artist}
              </div>
            </button>

            <WaveformBars isPlaying={isPlaying} compact />

            {/* Play / Pause Button */}
            <button
              type="button"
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

            {/* Expand Button */}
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
          /* Expanded Premium DJ-Style Floating Player Card */
          <motion.div
            key="full-player"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[360px] overflow-hidden rounded-3xl border border-[#D8BC91]/60 bg-[#29252A]/94 text-[#FFF8F0] shadow-[0_28px_60px_-18px_rgba(18,12,16,0.78)] backdrop-blur-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-[#FFF8F0]/10 px-4 pt-3.5 pb-2.5">
              <div className="flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPlaying ? 'bg-[#D8BC91] animate-pulse' : 'bg-[#FFF8F0]/35'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#D8BC91] uppercase">
                  {isCrossfading ? 'DJ Crossfade' : `${modeProfile.label} · ${effectiveTargetPercent}%`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPlayerExpanded(false)}
                aria-label="Player minimize karo"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#FFF8F0]/75 transition-colors hover:bg-[#FFF8F0]/10 hover:text-[#FFF8F0]"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4">
              {/* Album Art + Track Details + Waveform */}
              <div className="flex items-center gap-3.5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#D8BC91]/55 bg-[#3A2C31] shadow-md">
                  <ResponsivePhoto
                    media={currentTrack.coverMedia}
                    sizes="80px"
                  />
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
                    <WaveformBars isPlaying={isPlaying} />
                  </div>
                </div>
              </div>

              {/* Status / Graceful Error Banner */}
              {statusMessage && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-[#D8BC91]/35 bg-[#632D3B]/45 px-3 py-1.5 text-[11px] leading-snug text-[#FFF8F0]/90"
                >
                  {statusMessage}
                </p>
              )}

              {/* Interactive Progress Bar */}
              <div className="mt-4">
                <div className="relative flex items-center">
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
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#FFF8F0]/60">
                  <span>{formatTime(currentTime)}</span>
                  <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
                </div>
              </div>

              {/* Primary Playback Controls */}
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

                {/* Mute & Preferred Volume Ceiling */}
                <div className="flex items-center gap-2 rounded-full border border-[#FFF8F0]/12 bg-[#FFF8F0]/6 px-2.5 py-1.5">
                  <button
                    type="button"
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

              {/* Track Queue */}
              <div className="mt-4 space-y-1 border-t border-[#FFF8F0]/10 pt-3">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
