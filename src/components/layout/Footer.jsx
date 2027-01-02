import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { STATIONS } from '../../data/journeyData';
import { UNSPLASH_CREDITS } from '../../data/unsplashMedia';
import { NAMES } from '../../config/names';

export default function Footer() {
  const { pathname } = useLocation();
  const [showMarginNote, setShowMarginNote] = useState(false);

  const currentIdx = STATIONS.findIndex((s) => s.path === pathname);
  const prevStation = currentIdx > 0 ? STATIONS[currentIdx - 1] : null;
  const nextStation =
    currentIdx >= 0 && currentIdx < STATIONS.length - 1 ? STATIONS[currentIdx + 1] : null;

  if (pathname === '/') return null;

  return (
    <footer className="border-t border-[#D8BC91]/40 bg-[#FFF8F0] text-[#29252A]">
      <div className="mx-auto max-w-5xl px-5 pt-12 pb-28 sm:px-8 sm:pt-16 sm:pb-24">
        {/* Previous / Next Station Links */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#D8BC91]/30 pb-8">
          {prevStation ? (
            <Link
              to={prevStation.path}
              className="group inline-flex items-center gap-2.5 text-sm text-[#6A5D63] transition-colors hover:text-[#632D3B]"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>
                <span className="block text-[10px] tracking-[0.18em] uppercase opacity-75">
                  Pichhla Stop
                </span>
                <span className="font-serif text-base font-medium text-[#29252A] group-hover:text-[#632D3B]">
                  {prevStation.code} · {prevStation.title}
                </span>
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextStation && (
            <Link
              to={nextStation.path}
              className="group inline-flex items-center gap-2.5 text-right text-sm text-[#6A5D63] transition-colors hover:text-[#632D3B]"
            >
              <span>
                <span className="block text-[10px] tracking-[0.18em] uppercase opacity-75">
                  Agla Stop
                </span>
                <span className="font-serif text-base font-medium text-[#29252A] group-hover:text-[#632D3B]">
                  {nextStation.code} · {nextStation.title}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>

        {/* Central Thought & Subtle Hidden P.S. Note */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-lg">
            <p className="font-serif text-lg italic leading-relaxed text-[#632D3B]">
              “Kabhi-kabhi sabse khoobsurat cheezein woh nahi hoti jo hum seedhe keh dete hain,
              balki woh chhoti yaadein hoti hain jo dil mein reh jaati hain, aur woh ehsaas jinhe
              kehne ki aakhirkar himmat mil jaati hai.”
            </p>
            <p className="mt-3 text-xs tracking-wide text-[#6A5D63]">
              Ek Chhota Sa Safar · {NAMES.senderFull} ki taraf se, {NAMES.recipient} ke liye
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <button
              type="button"
              onClick={() => setShowMarginNote((v) => !v)}
              aria-expanded={showMarginNote}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8BC91]/60 bg-[#FFFDF9] px-3.5 py-1.5 text-xs font-medium text-[#632D3B] transition-colors hover:border-[#632D3B]/45 hover:bg-[#F7EFE5]"
            >
              <Sparkles className="h-3 w-3 text-[#B59564]" aria-hidden="true" />
              <span>{showMarginNote ? 'P.S. Chhupao' : 'Ek Chhota Sa P.S.'}</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showMarginNote && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.28 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-[#D8BC91]/55 bg-[#FFFDF9] px-5 py-4 shadow-xs">
                <p className="font-hand text-xl leading-snug text-[#632D3B]">
                  P.S. — Chhoti-chhoti details par dhyan dene ke liye shukriya. Agar yeh padhte
                  waqt tumhare chehre par ek baar bhi muskaan aayi na, toh iski har ek line
                  likhna vasool ho gaya.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Unsplash Attribution Colophon */}
        <p className="mt-8 border-t border-[#D8BC91]/25 pt-5 text-[11px] leading-relaxed text-[#6A5D63]/80">
          Unsplash contributors ki khoobsurat tasveerein:{' '}
          {UNSPLASH_CREDITS.map((c, idx) => (
            <span key={c.name}>
              <a
                href={`${c.url}?utm_source=a_little_journey&utm_medium=referral`}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-[#D8BC91]/60 underline-offset-2 hover:text-[#632D3B]"
              >
                {c.name}
              </a>
              {idx < UNSPLASH_CREDITS.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
