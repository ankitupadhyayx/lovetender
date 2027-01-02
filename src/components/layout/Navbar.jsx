import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Music, Stamp, TrainFront, X } from 'lucide-react';
import { STATIONS } from '../../data/journeyData';
import { useAudio } from '../../context/AudioContext';
import { useJourney } from '../../context/JourneyContext';
import { NAMES } from '../../config/names';

export default function Navbar() {
  const { pathname } = useLocation();
  const isPlatformHero = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    currentTrack,
    isPlaying,
    usingAmbientFallback,
    playerExpanded,
    setPlayerExpanded,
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
    if (currentStation?.id) {
      markStationVisited(currentStation.id);
    }
  }, [pathname, currentStation?.id, markStationVisited]);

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
              {NAMES.sender} · {NAMES.recipient}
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

        {/* Right Controls: Stamps, Unified Player Trigger & Mobile Menu */}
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

          {/* Subtle Music Sync Pill (opens FloatingMusicPlayer) */}
          <button
            type="button"
            onClick={() => setPlayerExpanded(!playerExpanded)}
            aria-expanded={playerExpanded}
            aria-label="Adaptive music player kholo"
            className={`hidden min-h-9 items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors sm:inline-flex ${
              isPlatformHero
                ? 'border-[#D8BC91]/40 bg-[#29252A]/60 text-[#FFF8F0] hover:border-[#D8BC91]'
                : 'border-[#D8BC91]/60 bg-[#FFFDF9] text-[#29252A] shadow-xs hover:bg-[#F7EFE5]'
            }`}
          >
            <Music
              className={`h-3.5 w-3.5 ${isPlaying ? 'text-[#D8BC91]' : 'opacity-75'}`}
              aria-hidden="true"
            />
            <span className="max-w-[100px] truncate">
              {isPlaying
                ? usingAmbientFallback
                  ? 'Dhun On'
                  : currentTrack.title
                : 'Music'}
            </span>
          </button>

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
