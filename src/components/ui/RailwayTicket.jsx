import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, TrainFront } from 'lucide-react';
import { formatRecipientDisplay, NAMES } from '../../config/names';

// Crisp deterministic barcode pattern (looks like real PRS/UTS railway ticket barcode)
const BARCODE_BARS = [
  2, 1, 3, 1, 1, 2, 1, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2,
  1, 1, 2, 1,
];

function TicketBarcode() {
  let cursor = 0;
  return (
    <svg
      viewBox="0 0 112 28"
      className="h-7 w-28 shrink-0 text-[#29252A]/85 sm:h-8 sm:w-32"
      aria-hidden="true"
    >
      {BARCODE_BARS.map((width, idx) => {
        const x = cursor;
        cursor += width + (idx % 2 === 0 ? 1.2 : 1.8);
        return (
          <rect
            key={idx}
            x={x}
            y="0"
            width={width}
            height="28"
            fill="currentColor"
            opacity={idx % 3 === 0 ? 0.92 : 0.72}
          />
        );
      })}
    </svg>
  );
}

export default function RailwayTicket({ onBoard }) {
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      onClick={onBoard}
      data-cursor="interactive"
      aria-label="Safar shuru karne ke liye railway ticket par tap karo"
      className="group relative block w-full text-left focus-visible:outline-none"
    >
      <motion.div
        whileHover={prefersReduced ? undefined : { y: -6, rotate: 0 }}
        whileTap={prefersReduced ? undefined : { scale: 0.985, rotate: -0.5 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[18px] border border-[#C9AA79]/85 bg-[#FCF5EA] text-[#29252A] shadow-[0_28px_60px_-20px_rgba(10,6,8,0.72),0_2px_0_rgba(255,255,255,0.55)_inset]"
      >
        {/* Ultra-subtle diagonal railway security guilloché tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-38deg, #632D3B 0px, #632D3B 1px, transparent 1px, transparent 11px)',
          }}
        />

        {/* Soft cotton paper glow + warm edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 18%, rgba(216,188,145,0.18), transparent 48%), radial-gradient(circle at 88% 82%, rgba(217,165,165,0.16), transparent 52%)',
          }}
        />

        {/* Subtle metallic foil shimmer sweep on hover */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-2/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFFDF9]/45 to-transparent opacity-0 transition-all duration-1000 group-hover:left-[120%] group-hover:opacity-100"
          />
        )}

        {/* Top Heritage Railway Header Strip */}
        <div className="relative flex items-center justify-between border-b-2 border-[#D8BC91]/80 bg-[#632D3B] px-5 py-2.5 text-[#FFF8F0] sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D8BC91]/65 bg-[#4A1F2B]">
              <TrainFront className="h-3.5 w-3.5 text-[#D8BC91]" aria-hidden="true" />
            </span>
            <div className="leading-none">
              <span className="block font-serif text-[13px] font-semibold tracking-[0.14em] uppercase">
                Dil Express
              </span>
              <span className="block text-[9px] tracking-[0.2em] text-[#D8BC91]/90 uppercase">
                Special Journey Pass
              </span>
            </div>
          </div>

          <div className="text-right font-mono leading-tight">
            <span className="block text-[8px] tracking-[0.2em] text-[#D8BC91]/80 uppercase">
              PNR No.
            </span>
            <span className="text-[11px] font-semibold tracking-[0.12em] text-[#FFF8F0]">
              {NAMES.pnrCode}
            </span>
          </div>
        </div>

        {/* Main Ticket Body */}
        <div className="relative px-5 pt-4 pb-4 sm:px-6 sm:pt-5">
          {/* Classic Railway Station Code Route Row */}
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <div>
              <span className="block font-mono text-[9px] tracking-[0.2em] text-[#6A5D63] uppercase">
                From
              </span>
              <span className="block font-mono text-2xl font-bold tracking-wider text-[#29252A] sm:text-[1.75rem]">
                {NAMES.senderCode}
              </span>
              <span className="block font-serif text-base font-medium text-[#6A5D63]">
                {NAMES.sender}
              </span>
            </div>

            <div className="flex flex-col items-center px-1">
              <span className="font-mono text-[8px] tracking-[0.18em] text-[#632D3B]/80 uppercase">
                05 Stops
              </span>
              <div className="relative my-1.5 flex w-full items-center">
                <span className="h-2 w-2 rounded-full border-2 border-[#632D3B] bg-[#FCF5EA]" />
                <span className="h-px flex-1 border-t border-dashed border-[#632D3B]/55" />
                <motion.span
                  aria-hidden="true"
                  animate={prefersReduced ? undefined : { x: [-4, 4, -4] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="mx-1 text-[#632D3B]"
                >
                  <ArrowRight className="h-3 w-3" />
                </motion.span>
                <span className="h-px flex-1 border-t border-dashed border-[#632D3B]/55" />
                <span className="h-2 w-2 rounded-full bg-[#632D3B]" />
              </div>
              <span className="font-mono text-[8px] tracking-[0.16em] text-[#6A5D63] uppercase">
                Direct · Dil Line
              </span>
            </div>

            <div className="text-right">
              <span className="block font-mono text-[9px] tracking-[0.2em] text-[#6A5D63] uppercase">
                To
              </span>
              <span className="block font-mono text-2xl font-bold tracking-wider text-[#632D3B] sm:text-[1.75rem]">
                {NAMES.recipientCode}
              </span>
              <span className="block font-serif text-sm font-medium text-[#632D3B] sm:text-base">
                {formatRecipientDisplay()}
              </span>
            </div>
          </div>

          {/* Authentic 4-Cell Railway PRS Details Grid */}
          <div className="mt-4 grid grid-cols-2 divide-y divide-[#D8BC91]/45 border-y border-[#D8BC91]/60 font-mono sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="py-2 pr-2 sm:py-2.5 sm:pr-3">
              <span className="block text-[8px] tracking-[0.18em] text-[#6A5D63] uppercase">
                Date
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-[#29252A]">
                01-01-2027
              </span>
            </div>
            <div className="py-2 pl-2 sm:px-3 sm:py-2.5">
              <span className="block text-[8px] tracking-[0.18em] text-[#6A5D63] uppercase">
                Class
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-[#632D3B]">
                DIL-1ST
              </span>
            </div>
            <div className="py-2 pr-2 sm:px-3 sm:py-2.5">
              <span className="block text-[8px] tracking-[0.18em] text-[#6A5D63] uppercase">
                Coach / Seat
              </span>
              <span className="mt-0.5 block whitespace-nowrap text-[11px] font-semibold text-[#29252A]">
                W1 · 01
              </span>
            </div>
            <div className="py-2 pl-2 sm:py-2.5 sm:pl-3 sm:text-right">
              <span className="block text-[8px] tracking-[0.18em] text-[#6A5D63] uppercase">
                Fare
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-[#632D3B]">
                1 Smile
              </span>
            </div>
          </div>

          {/* Handwritten Personal Whisper */}
          <p className="mt-3.5 font-hand text-xl leading-snug text-[#632D3B] sm:text-[1.35rem]">
            “Kuch shabd, kuch ehsaas, aur woh chhoti-chhoti baatein jo main aksar keh nahi
            paata...”
          </p>
        </div>

        {/* Perforation Tear Seam with Real Side Punch Notches */}
        <div className="relative flex items-center" aria-hidden="true">
          <span className="absolute -left-2.5 h-5 w-5 rounded-full border border-[#C9AA79]/75 bg-[#29252A]" />
          <div className="mx-3 w-full border-t-[1.5px] border-dashed border-[#B59564]/75" />
          <span className="absolute -right-2.5 h-5 w-5 rounded-full border border-[#C9AA79]/75 bg-[#29252A]" />
        </div>

        {/* Authentic Counterfoil Stub: Barcode + Rubber Stamp + Action */}
        <div className="relative flex items-center justify-between gap-3 bg-[#F6ECDC]/85 px-5 py-3.5 sm:px-6">
          <div className="flex flex-col gap-1">
            <TicketBarcode />
            <span className="font-mono text-[9px] tracking-[0.16em] text-[#6A5D63]">
              NO. {NAMES.ticketSerial} · NON-REFUNDABLE
            </span>
          </div>

          {/* Vintage Circular Railway Rubber Ink Stamp */}
          <div
            aria-hidden="true"
            className="hidden h-14 w-14 shrink-0 rotate-[-11deg] flex-col items-center justify-center rounded-full border-2 border-double border-[#632D3B]/65 text-center font-mono text-[6.5px] leading-tight font-bold tracking-[0.08em] text-[#632D3B]/75 uppercase sm:flex"
          >
            <span>Verified</span>
            <span className="my-0.5 h-px w-8 bg-[#632D3B]/45" />
            <span>01.01.27</span>
            <span>Confirmed</span>
          </div>

          <div className="text-right">
            <span className="block font-mono text-[8.5px] tracking-[0.16em] text-[#6A5D63] uppercase">
              Tap To Board
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 font-serif text-base font-semibold text-[#632D3B] transition-transform group-hover:translate-x-1">
              <span>Andar chalo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </motion.div>
    </button>
  );
}
