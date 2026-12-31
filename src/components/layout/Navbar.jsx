import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Music, Pause, Play, Stamp, TrainFront, Volume2, X } from 'lucide-react';
import { STATIONS } from '../../data/journeyData';
import { useAudio } from '../../context/AudioContext';
import { useJourney } from '../../context/JourneyContext';

export default function Navbar() {
  const { pathname } = useLocation();
  const isPlatformHero = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trackMenuOpen, setTrackMenuOpen] = useState(false);
  const trackMenuRef = useRef(null);

  const {
    tracks,
    currentTrack,
    activeTrackIndex,
    isPlaying,
    usingAmbientFallback,
    togglePlay,
    selectTrack,
  } = useAudio();

  const { visitedIds, setPassportOpen, markStationVisited } = useJourney();

  const currentIndex = Math.max(
    0,
    STATIONS.findIndex((s) => s.path === pathname)
  );
  const currentStation = STATIONS[currentIndex] || STATIONS[0];
  const progressPercent = ((currentIndex + 1) / STATIONS.length) * 100;

  useEffect(() => {
    setMobileMenuOpen(false);
    setTrackMenuOpen(false);
    if (currentStation?.id) {
      markStationVisited(currentStation.id);
    }
  }, [pathname, currentStation?.id, markStationVisited]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (trackMenuRef.current && !trackMenuRef.current.contains(e.target)) {
        setTrackMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-colors duration-500 ${
        isPlatformHero
          ? 'border-b border-[#D8BC91]/20 bg-[#29252A]/55 text-[#FFF8F0] backdrop-blur-md'
          : 'border-b border-[#D8BC91]/40 bg-[#FFF8F0]/90 text-[#29252A] backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-left transition-opacity hover:opacity-85"
          aria-label="Ek Chhota Sa Safar — Shuruaat"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              isPlatformHero
                ? 'border-[#D8BC91]/45 bg-[#FFF8F0]/10 text-[#D8BC91]'
                : 'border-[#D8BC91]/70 bg-[#FFFDF9] text-[#632D3B]'
            }`}
          >
            <TrainFront className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-base font-semibold tracking-wide sm:text-lg">
              Ek Chhota Sa Safar
            </span>
            <span
              className={`hidden text-[10px] tracking-[0.2em] uppercase sm:block ${
                isPlatformHero ? 'text-[#D8BC91]/85' : 'text-[#6A5D63]'
              }`}
            >
              Hardik · Anshika
            </span>
          </div>
        </Link>

        {/* Desktop 5-Station Route Navigation */}
        <nav aria-label="Journey stations" className="hidden items-center gap-1 lg:flex">
          {STATIONS.map((station) => {
            const active = station.path === pathname;
            return (
              <Link
                key={station.id}
                to={station.path}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? isPlatformHero
                      ? 'text-[#29252A]'
                      : 'text-[#FFF8F0]'
                    : isPlatformHero
                      ? 'text-[#FFF8F0]/80 hover:text-[#FFF8F0]'
                      : 'text-[#6A5D63] hover:text-[#632D3B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className={`absolute inset-0 -z-10 rounded-full ${
                      isPlatformHero ? 'bg-[#D8BC91]' : 'bg-[#632D3B]'
                    }`}
                  />
                )}
                <span className="mr-1.5 font-mono text-[10px] opacity-70">{station.code}</span>
                <span>{station.shortLabel}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Stamps, Music & Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* Pocket Passport Stamps Trigger */}
          <button
            type="button"
            onClick={() => setPassportOpen(true)}
            aria-label={`Station stamps dekho (${visitedIds.length} mein se ${STATIONS.length})`}
            className={`flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              isPlatformHero
                ? 'border-[#D8BC91]/40 bg-[#29252A]/55 text-[#D8BC91] hover:bg-[#FFF8F0]/10'
                : 'border-[#D8BC91]/60 bg-[#FFFDF9] text-[#632D3B] shadow-xs hover:bg-[#F7EFE5]'
            }`}
          >
            <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono text-[11px]">
              {visitedIds.length}/{STATIONS.length}
            </span>
          </button>

          {/* Audio Player Widget */}
          <div className="relative" ref={trackMenuRef}>
            <div
              className={`flex items-center rounded-full border p-0.5 transition-colors ${
                isPlatformHero
                  ? 'border-[#D8BC91]/40 bg-[#29252A]/60 text-[#FFF8F0]'
                  : 'border-[#D8BC91]/60 bg-[#FFFDF9] text-[#29252A] shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={togglePlay}
                aria-pressed={isPlaying}
                aria-label={isPlaying ? 'Background music roko' : 'Background music chalao'}
                className="flex min-h-9 items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors hover:opacity-80"
              >
                {isPlaying ? (
                  <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                    <span className="w-0.5 bg-[#D9A5A5] animate-[pulse_0.9s_ease-in-out_infinite] h-3 rounded-full" />
                    <span className="w-0.5 bg-[#D8BC91] animate-[pulse_0.65s_ease-in-out_infinite] h-2 rounded-full" />
                    <span className="w-0.5 bg-[#D9A5A5] animate-[pulse_1.1s_ease-in-out_infinite] h-2.5 rounded-full" />
                  </span>
                ) : (
                  <Music className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isPlaying
                    ? usingAmbientFallback
                      ? 'Dhun On'
                      : currentTrack.title
                    : 'Gaane'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTrackMenuOpen((o) => !o)}
                aria-expanded={trackMenuOpen}
                aria-label="Gaana chuno"
                className={`flex h-8 w-7 items-center justify-center rounded-full border-l transition-colors ${
                  isPlatformHero
                    ? 'border-[#D8BC91]/25 hover:bg-[#FFF8F0]/10'
                    : 'border-[#D8BC91]/35 hover:bg-[#F7EFE5]'
                }`}
              >
                <ChevronDown className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              </button>
            </div>

            <AnimatePresence>
              {trackMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#D8BC91]/55 bg-[#FFFDF9] p-2.5 text-[#29252A] shadow-xl"
                >
                  <div className="mb-1.5 flex items-center justify-between px-2 pt-1">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#6A5D63] uppercase">
                      Gaana Chuno
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-[#632D3B]/70" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    {tracks.map((track, idx) => {
                      const selected = idx === activeTrackIndex;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            selectTrack(idx);
                            setTrackMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? 'bg-[#632D3B]/10 text-[#632D3B]'
                              : 'hover:bg-[#F7EFE5]'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold">{track.title}</div>
                            <div className="text-[11px] text-[#6A5D63]">{track.subtitle}</div>
                          </div>
                          {selected && isPlaying ? (
                            <Pause className="h-3.5 w-3.5 text-[#632D3B]" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5 text-[#6A5D63]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 border-t border-[#D8BC91]/30 px-2 pt-2 text-[10px] leading-relaxed text-[#6A5D63]">
                    Bilkul optional hai — jab mann kare tabhi play karna.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Menu band karo' : 'Safar ka menu kholo'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border lg:hidden ${
              isPlatformHero
                ? 'border-[#D8BC91]/35 bg-[#29252A]/50 text-[#FFF8F0]'
                : 'border-[#D8BC91]/55 bg-[#FFFDF9] text-[#29252A]'
            }`}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Slim Route Progress Indicator */}
      <div
        className={`h-[2px] w-full ${
          isPlatformHero ? 'bg-[#FFF8F0]/10' : 'bg-[#D8BC91]/20'
        }`}
        role="progressbar"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={STATIONS.length}
        aria-label={`Safar ka stop ${currentIndex + 1} / ${STATIONS.length}: ${currentStation.title}`}
      >
        <motion.div
          className={`h-full ${isPlatformHero ? 'bg-[#D8BC91]' : 'bg-[#632D3B]'}`}
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile station navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#D8BC91]/35 bg-[#FFFDF9] text-[#29252A] lg:hidden"
          >
            <div className="mx-auto max-w-6xl space-y-1 px-4 py-4">
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#6A5D63] uppercase">
                  Safar Ke Stops ({currentStation.code} / 05)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPassportOpen(true);
                  }}
                  className="text-[11px] font-semibold text-[#632D3B] underline decoration-[#D8BC91] underline-offset-4"
                >
                  Stamps Dekho
                </button>
              </div>
              {STATIONS.map((station) => {
                const active = station.path === pathname;
                return (
                  <Link
                    key={station.id}
                    to={station.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm transition-colors ${
                      active
                        ? 'bg-[#632D3B] text-[#FFF8F0]'
                        : 'text-[#29252A] hover:bg-[#F7EFE5]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs opacity-70">{station.code}</span>
                      <div>
                        <div className="font-serif text-base font-medium leading-snug">
                          {station.title}
                        </div>
                        <div
                          className={`text-[11px] ${
                            active ? 'text-[#FFF8F0]/75' : 'text-[#6A5D63]'
                          }`}
                        >
                          {station.hindiSub}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
