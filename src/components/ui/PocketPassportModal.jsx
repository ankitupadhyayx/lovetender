import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Check, Stamp, TrainFront, X } from 'lucide-react';
import { SHAYARI_CARDS, STATIONS } from '../../data/journeyData';
import { useJourney } from '../../context/JourneyContext';
import { NAMES } from '../../config/names';

export default function PocketPassportModal() {
  const prefersReduced = useReducedMotion();
  const {
    visitedIds,
    favouriteShayariIds,
    passportOpen,
    setPassportOpen,
  } = useJourney();

  useEffect(() => {
    if (!passportOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setPassportOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [passportOpen, setPassportOpen]);

  const savedPoems = SHAYARI_CARDS.filter((c) => favouriteShayariIds.includes(c.id));

  return (
    <AnimatePresence>
      {passportOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] flex items-end justify-center bg-[#29252A]/65 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="passport-modal-title"
          onClick={() => setPassportOpen(false)}
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="paper-texture relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#D8BC91]/75 p-6 text-[#29252A] shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setPassportOpen(false)}
              aria-label="Pocket pass band karo"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#D8BC91]/60 text-[#6A5D63] transition-colors hover:bg-[#F7EFE5] hover:text-[#29252A]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
              <Stamp className="h-3.5 w-3.5 text-[#B59564]" aria-hidden="true" />
              <span>Pocket Yaadein Pass</span>
            </div>

            <h2 id="passport-modal-title" className="mt-1.5 font-serif text-3xl font-semibold text-[#29252A]">
              {NAMES.recipient} Ke Station Stamps
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6A5D63]">
              Is safar ke har stop par jaate hi tumhare ticket par ek chhota sa ink stamp lag
              jaata hai.
            </p>

            {/* 5-Stop Stamp Grid */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STATIONS.map((station) => {
                const stamped = visitedIds.includes(station.id);
                return (
                  <Link
                    key={station.id}
                    to={station.path}
                    onClick={() => setPassportOpen(false)}
                    className={`group flex items-center justify-between rounded-2xl border p-3.5 transition-all ${
                      stamped
                        ? 'border-[#632D3B]/35 bg-[#FFF8F0] shadow-xs hover:border-[#632D3B]'
                        : 'border-dashed border-[#D8BC91]/70 bg-[#FFFDF9]/60 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-[10px] text-[#6A5D63]">
                        STOP {station.code}
                      </span>
                      <div className="font-serif text-base font-semibold text-[#29252A] group-hover:text-[#632D3B]">
                        {station.shortLabel}
                      </div>
                      <div className="text-[11px] text-[#6A5D63]">{station.hindiSub}</div>
                    </div>

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-transform ${
                        stamped
                          ? 'rotate-[-8deg] border-[#632D3B] bg-[#632D3B]/10 text-[#632D3B]'
                          : 'border-dashed border-[#D8BC91] text-[#D8BC91]'
                      }`}
                    >
                      {stamped ? (
                        <Check className="h-4 w-4" aria-label="Stamped" />
                      ) : (
                        <TrainFront className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Bookmarked Shayari Section */}
            <div className="mt-6 border-t border-[#D8BC91]/40 pt-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#632D3B]">
                  <Bookmark className="h-3.5 w-3.5 text-[#B59564]" aria-hidden="true" />
                  <span>Save Ki Hui Lines ({savedPoems.length})</span>
                </div>
                <Link
                  to="/kuch-alfaaz"
                  onClick={() => setPassportOpen(false)}
                  className="text-xs font-medium text-[#632D3B] underline decoration-[#D8BC91] underline-offset-4"
                >
                  Shayari Kholo
                </Link>
              </div>

              {savedPoems.length === 0 ? (
                <p className="mt-2.5 text-xs italic text-[#6A5D63]">
                  Station 03 par kisi bhi shayari ke ribbon par tap karke apni favourite line
                  yahan save kar sakti ho.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {savedPoems.map((poem) => (
                    <div
                      key={poem.id}
                      className="rounded-xl border border-[#D8BC91]/50 bg-[#FFF8F0] px-4 py-3"
                    >
                      <div className="text-[10px] font-semibold tracking-[0.18em] text-[#632D3B] uppercase">
                        {poem.title}
                      </div>
                      <p className="mt-1 font-serif text-sm italic text-[#29252A]">
                        “{poem.lines[0]} {poem.lines[1]}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
