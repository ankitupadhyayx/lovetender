import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MailOpen, RotateCcw } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import PlaceholderSlot from '../components/ui/PlaceholderSlot';
import ResponsivePhoto from '../components/ui/ResponsivePhoto';
import { DIARY_PASSAGES, LETTER_CONTENT } from '../data/journeyData';
import { UNSPLASH_MEDIA } from '../data/unsplashMedia';
import { NAMES } from '../config/names';

export default function Page4Letter() {
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState('sealed'); // 'sealed' | 'opening' | 'open'
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    if (prefersReduced) {
      setStage('open');
      return;
    }
    setStage('opening');
    timerRef.current = setTimeout(() => {
      setStage('open');
    }, 900);
  };

  const handleFoldEnvelope = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStage('sealed');
  };

  const renderParagraph = (paragraph, idx) => {
    const markerStart = paragraph.indexOf('[Personal Placeholder:');
    if (markerStart === -1) {
      return (
        <p key={idx} className="text-[15.5px] leading-[1.88] text-[#29252A]/90 sm:text-[17px]">
          {paragraph}
        </p>
      );
    }

    const markerEnd = paragraph.indexOf(']', markerStart);
    const before = paragraph.slice(0, markerStart).trim();
    const placeholder = paragraph.slice(markerStart, markerEnd + 1);
    const after = paragraph.slice(markerEnd + 1).trim();

    return (
      <div key={idx} className="space-y-4">
        <p className="text-[15.5px] leading-[1.88] text-[#29252A]/90 sm:text-[17px]">
          {before} {after}
        </p>
        <PlaceholderSlot label="Specific Maafi Ya Pal (Optional)" text={placeholder} />
      </div>
    );
  };

  const isEnvelopeOpenAnim = stage === 'opening';

  return (
    <PageShell
      stationCode="04"
      kicker="Jo Kabhi Keh Nahi Paaya"
      title="Ek khat, bina kisi jhijhak ke"
      subtitle="Na koi rehearsal, na train ka intezaar karte hue jaldbazi mein boli baatein. Bas seedhi sachchai, aaraam se likhi hui — tumhare liye, tumhari marzi se padhne ke liye."
    >
      <div className="relative mx-auto max-w-3xl">
        {/* Soft Unsplash candle & vintage paper atmosphere behind reading canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-14 hidden h-88 w-68 overflow-hidden rounded-3xl opacity-30 lg:block"
        >
          <ResponsivePhoto media={UNSPLASH_MEDIA.lettersFlowers} sizes="280px" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#FFF8F0]/55 to-[#FFF8F0]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFF8F0] via-transparent to-[#FFF8F0]/40" />
        </div>

        <AnimatePresence mode="wait">
          {stage !== 'open' ? (
            /* Tactile Wax-Sealed Cotton Envelope */
            <motion.div
              key="envelope-view"
              data-music-mode="ambience"
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? false : { opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center py-6 sm:py-10"
            >
              <button
                type="button"
                onClick={handleOpenEnvelope}
                data-cursor="interactive"
                aria-label={`Seal tod kar ${NAMES.sender} ka khat kholo`}
                className="group relative w-full max-w-xl text-left focus-visible:outline-none"
                style={{ perspective: '1000px' }}
              >
                <div className="paper-texture relative overflow-hidden rounded-3xl border border-[#D8BC91]/80 px-6 pt-28 pb-12 shadow-[0_30px_60px_-28px_rgba(41,37,42,0.28)] transition-transform duration-500 group-hover:-translate-y-1.5 sm:px-12 sm:pt-36 sm:pb-14">
                  {/* Letter peeking out as flap opens */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      y: isEnvelopeOpenAnim ? -48 : 16,
                      opacity: isEnvelopeOpenAnim ? 1 : 0.3,
                    }}
                    transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute top-6 right-8 left-8 h-28 rounded-t-xl border border-[#D8BC91]/60 bg-[#FFFDF9] px-5 py-4 shadow-sm"
                  >
                    <p className="font-hand text-xl text-[#632D3B]">{LETTER_CONTENT.salutation}</p>
                  </motion.div>

                  {/* Envelope Top Triangular Flap */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      rotateX: isEnvelopeOpenAnim ? 170 : 0,
                      opacity: isEnvelopeOpenAnim ? 0.55 : 1,
                    }}
                    transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                    className="absolute top-0 right-0 left-0 z-10 h-32 origin-top border-b border-[#D8BC91]/55 bg-gradient-to-b from-[#F4E7DA] to-[#FFF8F0]"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 50% 96%)' }}
                  />

                  {/* Wax Seal Stamp */}
                  <motion.div
                    initial={false}
                    animate={{
                      scale: isEnvelopeOpenAnim ? 0.75 : 1,
                      opacity: isEnvelopeOpenAnim ? 0 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="absolute top-20 left-1/2 z-20 -translate-x-1/2 sm:top-24"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D8BC91]/70 bg-[#632D3B] text-[#FFF8F0] shadow-lg transition-transform duration-500 group-hover:scale-105">
                      <span className="font-serif text-lg font-medium tracking-wider">
                        {NAMES.senderInitial} · {NAMES.recipientInitial}
                      </span>
                    </div>
                  </motion.div>

                  <div className="relative z-10 mt-8 text-center">
                    <span className="text-[10px] font-semibold tracking-[0.24em] text-[#6A5D63] uppercase">
                      Band Lifafe Mein Ek Baat
                    </span>
                    <h2 className="mt-2 font-serif text-3xl font-semibold text-[#29252A] sm:text-4xl">
                      {NAMES.recipient} Ke Liye
                    </h2>
                    <p className="mt-2 font-hand text-2xl text-[#632D3B]">
                      Jo kabhi saamne se keh nahi paaya...
                    </p>

                    <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#632D3B] px-6 py-3 text-xs font-semibold tracking-wider text-[#FFF8F0] uppercase transition-colors group-hover:bg-[#4A1F2B]">
                      <MailOpen className="h-4 w-4" aria-hidden="true" />
                      <span>{isEnvelopeOpenAnim ? 'Khul raha hai...' : 'Khat Kholo'}</span>
                    </div>
                  </div>
                </div>
              </button>
            </motion.div>
          ) : (
            /* Unfolded Cotton Paper Letter */
            <motion.article
              key="open-letter"
              data-music-mode="reading"
              initial={prefersReduced ? false : { opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? false : { opacity: 0, y: 20 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="paper-texture relative overflow-hidden rounded-3xl border border-[#D8BC91]/65 px-6 py-8 shadow-[0_28px_60px_-28px_rgba(41,37,42,0.24)] sm:px-12 sm:py-14"
            >
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#D8BC91]/40 pb-5">
                <span className="text-[11px] font-semibold tracking-[0.2em] text-[#6A5D63] uppercase">
                  {LETTER_CONTENT.dateLabel}
                </span>

                <button
                  type="button"
                  onClick={handleFoldEnvelope}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6A5D63] transition-colors hover:text-[#632D3B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lifafe mein wapas rakho</span>
                </button>
              </div>

              <h2 className="font-hand text-3xl font-medium text-[#632D3B] sm:text-4xl">
                {LETTER_CONTENT.salutation}
              </h2>

              <div className="mt-7 space-y-6">
                {LETTER_CONTENT.paragraphs.map((p, idx) => renderParagraph(p, idx))}
              </div>

              <div className="mt-10 border-t border-[#D8BC91]/40 pt-7">
                <p className="font-serif text-xl italic text-[#29252A]">
                  {LETTER_CONTENT.closingLine}
                </p>
                <p className="mt-4 font-hand text-3xl font-semibold text-[#632D3B]">
                  {LETTER_CONTENT.signature}
                </p>
                <p className="mt-5 max-w-xl font-serif text-base italic leading-relaxed text-[#6A5D63]">
                  {DIARY_PASSAGES.afterLetter}
                </p>
              </div>
            </motion.article>
          )}
        </AnimatePresence>

        {/* Next Station Banner */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8BC91]/50 bg-[#F7EFE5]/70 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#632D3B] uppercase">
              Aakhiri Stop · Station 05
            </span>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-[#29252A]">
              Bas Ek Chhota Sa Sawaal
            </h3>
            <p className="mt-1 text-sm text-[#6A5D63]">
              Ek gehri saans lo, shaam ki khuli hawa mein aao, aur aakhiri baat padho.
            </p>
          </div>

          <Link
            to="/just-one-question"
            className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full bg-[#632D3B] px-6 py-3 text-sm font-medium text-[#FFF8F0] shadow-sm transition-colors hover:bg-[#4A1F2B]"
          >
            <span>Aakhiri Station</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
