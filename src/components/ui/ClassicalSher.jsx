import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Understated, diary-grade classical Urdu/Hindi couplet display.
 * Roman Hindi stays primary & effortlessly readable; Urdu Nastaliq and
 * Devanagari are available as quiet optional secondary script toggles.
 */
export default function ClassicalSher({
  sher,
  musicMode = 'poetry',
  className = '',
  compact = false,
}) {
  const prefersReduced = useReducedMotion();
  const [scriptView, setScriptView] = useState(null); // null | 'urdu' | 'devanagari'

  const toggleScript = (next) => {
    setScriptView((prev) => (prev === next ? null : next));
  };

  return (
    <motion.figure
      data-music-mode={musicMode}
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={`paper-texture relative overflow-hidden rounded-3xl border border-[#D8BC91]/55 text-center shadow-[0_20px_48px_-30px_rgba(99,45,59,0.2)] ${
        compact ? 'px-6 py-8 sm:px-10 sm:py-10' : 'px-6 py-10 sm:px-12 sm:py-14'
      } ${className}`}
    >
      {/* Delicate top hairline ornament */}
      <div
        aria-hidden="true"
        className="mx-auto mb-5 flex items-center justify-center gap-3 text-[#D8BC91]"
      >
        <span className="h-px w-10 bg-[#D8BC91]/70" />
        <span className="h-1.5 w-1.5 rotate-45 border border-[#632D3B]/45 bg-[#D9A5A5]/45" />
        <span className="h-px w-10 bg-[#D8BC91]/70" />
      </div>

      {/* Very small contextual label */}
      <div className="mb-4 text-[10px] font-semibold tracking-[0.24em] text-[#6A5D63]/85 uppercase">
        {sher.contextLabel}
      </div>

      {/* Primary Readable Roman Hindi Couplet */}
      <blockquote className="mx-auto max-w-xl space-y-2.5">
        {sher.roman.map((line, idx) => (
          <motion.p
            key={line}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: 0.7,
              delay: 0.12 + idx * 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`font-serif italic leading-[1.6] text-[#29252A] ${
              compact ? 'text-[1.4rem] sm:text-[1.75rem]' : 'text-[1.55rem] sm:text-[2rem]'
            }`}
          >
            {line}
          </motion.p>
        ))}
      </blockquote>

      {/* Optional Secondary Script Presentation */}
      <AnimatePresence mode="wait">
        {scriptView === 'urdu' && sher.urdu && (
          <motion.div
            key="urdu"
            dir="rtl"
            lang="ur"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="mx-auto mt-6 max-w-xl space-y-3 border-t border-[#D8BC91]/35 pt-5"
          >
            {sher.urdu.map((line) => (
              <p
                key={line}
                className="text-xl leading-[2.3] text-[#632D3B]/90 sm:text-2xl"
                style={{ fontFamily: 'var(--font-urdu)' }}
              >
                {line}
              </p>
            ))}
          </motion.div>
        )}

        {scriptView === 'devanagari' && sher.devanagari && (
          <motion.div
            key="devanagari"
            lang="hi"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="mx-auto mt-6 max-w-xl space-y-2 border-t border-[#D8BC91]/35 pt-5"
          >
            {sher.devanagari.map((line) => (
              <p
                key={line}
                className="text-lg leading-[1.9] text-[#632D3B]/90 sm:text-xl"
                style={{ fontFamily: 'var(--font-devanagari)' }}
              >
                {line}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Small Elegant Poet Attribution & Quiet Script Toggle */}
      <figcaption className="mt-6 flex flex-col items-center gap-3">
        <span className="font-serif text-sm tracking-wide text-[#632D3B]/85">
          — {sher.poet}
        </span>

        {(sher.urdu || sher.devanagari) && (
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase">
            {sher.devanagari && (
              <button
                type="button"
                onClick={() => toggleScript('devanagari')}
                aria-pressed={scriptView === 'devanagari'}
                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                  scriptView === 'devanagari'
                    ? 'bg-[#632D3B]/12 text-[#632D3B]'
                    : 'text-[#6A5D63]/75 hover:text-[#632D3B]'
                }`}
              >
                Devanagari
              </button>
            )}
            {sher.urdu && (
              <button
                type="button"
                onClick={() => toggleScript('urdu')}
                aria-pressed={scriptView === 'urdu'}
                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                  scriptView === 'urdu'
                    ? 'bg-[#632D3B]/12 text-[#632D3B]'
                    : 'text-[#6A5D63]/75 hover:text-[#632D3B]'
                }`}
              >
                Urdu script
              </button>
            )}
          </div>
        )}
      </figcaption>
    </motion.figure>
  );
}
