import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import ResponsivePhoto from './ResponsivePhoto';
import PlaceholderSlot from './PlaceholderSlot';

export default function FlipPolaroid({
  media,
  title,
  caption,
  backTitle,
  backNote,
  placeholderLabel,
  placeholderText,
  tiltClass = '',
}) {
  const prefersReduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className={`group relative w-full ${tiltClass}`}
      style={{ perspective: '1200px' }}
    >
      <motion.button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${title} polaroid — ${flipped ? 'front photo dekhne ke liye' : 'peechhe ka note padhne ke liye'} tap karo`}
        data-cursor="interactive"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          prefersReduced
            ? { duration: 0.01 }
            : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ transformStyle: 'preserve-3d' }}
        className="relative block w-full cursor-pointer text-left focus-visible:outline-none"
      >
        {/* Front Side: Tactile Polaroid Frame */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className="rounded-xl border border-[#D8BC91]/55 bg-[#FFFDF9] p-3 pb-5 shadow-[0_18px_38px_-22px_rgba(41,37,42,0.34)] transition-shadow duration-300 group-hover:shadow-[0_24px_46px_-22px_rgba(99,45,59,0.28)]"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#F7EFE5]">
            <ResponsivePhoto
              media={media}
              sizes="(max-width: 767px) 92vw, 24vw"
              imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#29252A]/28 via-transparent to-transparent"
            />
            <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#29252A]/72 px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#FFF8F0] backdrop-blur-sm">
              <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Palat kar dekho</span>
            </span>
          </div>

          <div className="mt-3.5 px-1">
            <h3 className="font-serif text-lg font-semibold text-[#29252A]">{title}</h3>
            <p className="mt-0.5 font-hand text-xl leading-tight text-[#632D3B]">{caption}</p>
          </div>
        </div>

        {/* Back Side: Handwritten Note & Personal Placeholder */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="paper-texture absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-xl border border-[#D8BC91]/75 p-5 sm:p-6 shadow-[0_18px_38px_-22px_rgba(41,37,42,0.32)]"
        >
          <div>
            <div className="flex items-center justify-between border-b border-[#D8BC91]/40 pb-2.5">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#632D3B] uppercase">
                Polaroid Ke Peechhe
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#6A5D63]">
                <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
                Seedha karo
              </span>
            </div>

            <h3 className="mt-3.5 font-serif text-xl font-semibold text-[#29252A]">
              {backTitle}
            </h3>
            <p className="mt-2 font-hand text-xl leading-snug text-[#632D3B]">
              {backNote}
            </p>
          </div>

          <PlaceholderSlot
            label={placeholderLabel}
            text={placeholderText}
            className="mt-3"
          />
        </div>
      </motion.button>
    </div>
  );
}
