import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, Feather, Maximize2, Shuffle, X } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import {
  DIARY_PASSAGES,
  HARDIK_KAVITA,
  SHAYARI_CARDS,
  SHAYARI_CATEGORIES,
} from '../data/journeyData';
import { useJourney } from '../context/JourneyContext';

export default function Page3Shayari() {
  const prefersReduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState('Sabhi');
  const [expandedNotes, setExpandedNotes] = useState({});
  const [focusIndex, setFocusIndex] = useState(null);

  const { favouriteShayariIds, toggleFavouriteShayari } = useJourney();

  const filteredCards = useMemo(() => {
    if (selectedCategory === 'Sabhi') return SHAYARI_CARDS;
    return SHAYARI_CARDS.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  const toggleMarginNote = (id) => {
    setExpandedNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRandomDraw = () => {
    if (filteredCards.length === 0) return;
    const randomIdx = Math.floor(Math.random() * filteredCards.length);
    setFocusIndex(randomIdx);
  };

  const activeFocusCard = focusIndex !== null ? filteredCards[focusIndex] : null;

  useEffect(() => {
    if (focusIndex === null) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setFocusIndex(null);
      if (e.key === 'ArrowRight') {
        setFocusIndex((i) => (i + 1) % filteredCards.length);
      }
      if (e.key === 'ArrowLeft') {
        setFocusIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusIndex, filteredCards.length]);

  return (
    <PageShell
      stationCode="03"
      kicker="Kuch Alfaaz Tumhare Naam"
      title="Woh baatein jo shayari mein zyada sachchi lagti hain"
      subtitle="Original Hinglish shayari — dosti, masti bhari muskaan, shaam ke safar aur un unkahe ehsaason par jo seedhe dil se nikle hain."
    >
      {/* Playful Affectionate Diary Intro */}
      <motion.div
        data-music-mode="reading"
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-10 max-w-2xl rounded-2xl border border-[#D8BC91]/45 bg-[#FFFDF9] px-6 py-5 shadow-xs"
      >
        <p className="text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
          {DIARY_PASSAGES.page3PlayfulNote.kicker}
        </p>
        <p className="mt-2 font-serif text-lg italic leading-relaxed text-[#29252A]/90 sm:text-xl">
          {DIARY_PASSAGES.page3PlayfulNote.text}
        </p>
      </motion.div>

      {/* Mood Filter Bar + Random Line Button */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Shayari ka mood chuno" className="flex flex-wrap gap-2">
          {SHAYARI_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setFocusIndex(null);
                }}
                className={`relative min-h-10 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? 'text-[#FFF8F0]'
                    : 'border border-[#D8BC91]/60 bg-[#FFFDF9] text-[#6A5D63] hover:border-[#632D3B]/40 hover:text-[#632D3B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shayari-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#632D3B]"
                  />
                )}
                {category}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleRandomDraw}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8BC91]/70 bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-[#632D3B] shadow-xs transition-colors hover:bg-[#F7EFE5]"
        >
          <Shuffle className="h-3.5 w-3.5 text-[#B59564]" aria-hidden="true" />
          <span>Ek random sher padho</span>
        </button>
      </div>

      {/* Interactive Poetry Cards Grid */}
      <motion.div layout data-music-mode="poetry" className="grid gap-7 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filteredCards.map((card, index) => {
            const noteOpen = Boolean(expandedNotes[card.id]);
            const saved = favouriteShayariIds.includes(card.id);
            return (
              <motion.article
                layout
                key={card.id}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, delay: index * 0.05 }}
                className="paper-texture group flex flex-col justify-between rounded-2xl border border-[#D8BC91]/55 p-6 shadow-[0_18px_40px_-28px_rgba(41,37,42,0.2)] transition-all hover:border-[#632D3B]/35 sm:p-8"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between border-b border-[#D8BC91]/35 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-serif text-lg italic text-[#632D3B]">
                        {card.number}.
                      </span>
                      <span className="text-[11px] font-semibold tracking-[0.2em] text-[#6A5D63] uppercase">
                        {card.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFavouriteShayari(card.id)}
                        aria-pressed={saved}
                        aria-label={saved ? `"${card.title}" bookmark hatao` : `"${card.title}" save karo`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                          saved
                            ? 'bg-[#632D3B]/12 text-[#632D3B]'
                            : 'text-[#6A5D63] hover:bg-[#F7EFE5] hover:text-[#632D3B]'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${saved ? 'fill-[#632D3B]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setFocusIndex(index)}
                        aria-label={`"${card.title}" ko focus view mein padho`}
                        className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] text-[#6A5D63] transition-colors hover:bg-[#F7EFE5] hover:text-[#632D3B]"
                      >
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                        <span>Bada padho</span>
                      </button>
                    </div>
                  </div>

                  <h2 className="font-serif text-xl font-semibold text-[#29252A] sm:text-2xl">
                    {card.title}
                  </h2>

                  <div className="mt-5 space-y-2.5">
                    {card.lines.map((line, lineIdx) => (
                      <motion.p
                        key={line}
                        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{
                          duration: 0.55,
                          delay: lineIdx * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="font-serif text-lg italic leading-relaxed text-[#29252A] sm:text-[1.22rem]"
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                </div>

                {/* Margin Note Interaction */}
                <div className="mt-6 flex flex-col gap-3 border-t border-[#D8BC91]/30 pt-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleMarginNote(card.id)}
                      aria-expanded={noteOpen}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#632D3B] transition-opacity hover:opacity-80"
                    >
                      <Feather className="h-3.5 w-3.5 text-[#B59564]" aria-hidden="true" />
                      <span>{noteOpen ? 'Chhota note chhupao' : 'Chhota note padho'}</span>
                    </button>

                    {saved && (
                      <span className="font-hand text-base text-[#632D3B]">
                        Pocket pass mein save
                      </span>
                    )}
                  </div>

                  <AnimatePresence>
                    {noteOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="rounded-xl bg-[#FFF8F0] px-4 py-3 font-hand text-xl leading-snug text-[#632D3B]">
                          {card.marginNote}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Featured Centerpiece: Hardik Ki Apni Shayari */}
      <motion.section
        data-music-mode="poetry"
        aria-labelledby="hardik-kavita-heading"
        initial={prefersReduced ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="paper-texture relative mt-16 overflow-hidden rounded-3xl border-2 border-[#D8BC91]/80 px-6 py-10 text-center shadow-[0_30px_60px_-28px_rgba(99,45,59,0.22)] sm:mt-20 sm:px-12 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#632D3B]/60 to-transparent"
        />

        <span className="inline-flex items-center gap-2 rounded-full border border-[#D8BC91]/75 bg-[#FFF8F0] px-4 py-1 text-[10px] font-semibold tracking-[0.24em] text-[#632D3B] uppercase">
          <Feather className="h-3 w-3 text-[#B59564]" aria-hidden="true" />
          <span>{HARDIK_KAVITA.kicker}</span>
        </span>

        <h2
          id="hardik-kavita-heading"
          className="mt-4 font-serif text-3xl font-semibold text-[#29252A] sm:text-5xl"
        >
          {HARDIK_KAVITA.title}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#6A5D63]">
          {HARDIK_KAVITA.subtitle}
        </p>

        {/* Short Original Literary Prose Introduction to Hardik's Complete Poem */}
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#D8BC91]/45 bg-[#FFF8F0]/85 px-5 py-5 text-left sm:px-7">
          <p className="mb-2.5 text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
            {DIARY_PASSAGES.beforeKavita.kicker}
          </p>
          <div className="space-y-3 font-serif text-base leading-[1.8] text-[#29252A]/88 sm:text-[1.08rem]">
            {DIARY_PASSAGES.beforeKavita.paragraphs.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-2xl space-y-10">
          {HARDIK_KAVITA.parts.map((part, pIdx) => (
            <div key={part.id} className="space-y-3">
              <div className="text-[11px] font-semibold tracking-[0.22em] text-[#B59564] uppercase">
                {part.label}
              </div>

              <div className="space-y-2">
                {part.lines.map((line, lIdx) => (
                  <motion.p
                    key={line}
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 0.6,
                      delay: pIdx * 0.15 + lIdx * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="font-serif text-2xl italic leading-relaxed text-[#29252A] sm:text-[1.9rem]"
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              {pIdx === 0 && (
                <div className="mx-auto pt-4 h-px w-16 bg-[#D8BC91]/70" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>

        {/* Highlighted Bottom Confession Line from Hardik */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mx-auto mt-12 max-w-xl rounded-2xl border border-[#D8BC91]/70 bg-[#FFF8F0] px-6 py-6"
        >
          <p className="font-serif text-2xl font-semibold leading-snug text-[#632D3B] sm:text-3xl">
            {HARDIK_KAVITA.confessionLine}
          </p>
          <p className="mt-2 font-hand text-xl text-[#6A5D63]">
            {HARDIK_KAVITA.attribution}
          </p>
        </motion.div>

        {/* Requested Bottom Button */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <Link
            to="/jo-keh-nahi-paaya"
            className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#632D3B] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#FFF8F0] shadow-md transition-all hover:bg-[#4A1F2B] hover:shadow-lg"
          >
            <span>{HARDIK_KAVITA.buttonLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <span className="text-[11px] tracking-[0.14em] text-[#6A5D63] uppercase">
            Agla Stop · Station 04: Jo Kabhi Keh Nahi Paaya
          </span>
        </div>
      </motion.section>

      {/* Focus Reader Modal */}
      <AnimatePresence>
        {activeFocusCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#29252A]/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="focus-poetry-title"
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? false : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.28 }}
              className="paper-texture relative w-full max-w-xl rounded-3xl border border-[#D8BC91]/70 p-7 shadow-2xl sm:p-10"
            >
              <button
                type="button"
                onClick={() => setFocusIndex(null)}
                aria-label="Focus view band karo"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#D8BC91]/50 text-[#6A5D63] transition-colors hover:bg-[#F7EFE5] hover:text-[#29252A]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeFocusCard.category}</span>
              </div>

              <h3
                id="focus-poetry-title"
                className="font-serif text-3xl font-semibold text-[#29252A]"
              >
                {activeFocusCard.title}
              </h3>

              <div className="mt-6 space-y-3 border-l-2 border-[#D8BC91] pl-5">
                {activeFocusCard.lines.map((line) => (
                  <p
                    key={line}
                    className="font-serif text-xl italic leading-relaxed text-[#29252A] sm:text-2xl"
                  >
                    {line}
                  </p>
                ))}
              </div>

              <p className="mt-6 font-hand text-xl text-[#632D3B]">
                {activeFocusCard.marginNote}
              </p>

              <div className="mt-8 flex items-center justify-between border-t border-[#D8BC91]/35 pt-4 text-xs text-[#6A5D63]">
                <button
                  type="button"
                  onClick={() =>
                    setFocusIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length)
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 font-medium hover:text-[#632D3B]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Pichhla
                </button>
                <span className="font-mono">
                  {focusIndex + 1} / {filteredCards.length}
                </span>
                <button
                  type="button"
                  onClick={() => setFocusIndex((i) => (i + 1) % filteredCards.length)}
                  className="inline-flex min-h-9 items-center gap-1.5 font-medium hover:text-[#632D3B]"
                >
                  Agla <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
