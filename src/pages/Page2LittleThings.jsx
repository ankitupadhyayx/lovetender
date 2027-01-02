import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import EditorialImage from '../components/ui/EditorialImage';
import PlaceholderSlot from '../components/ui/PlaceholderSlot';
import FlipPolaroid from '../components/ui/FlipPolaroid';
import ClassicalSher from '../components/ui/ClassicalSher';
import {
  CLASSICAL_SHERS,
  DIARY_PASSAGES,
  LITTLE_HABIT_TAGS,
  OBSERVATIONS,
  POLAROID_CARDS,
} from '../data/journeyData';
import { UNSPLASH_MEDIA } from '../data/unsplashMedia';
import { NAMES } from '../config/names';

export default function Page2LittleThings() {
  const prefersReduced = useReducedMotion();
  const parallaxRef = useRef(null);
  const [activeHabitId, setActiveHabitId] = useState(LITTLE_HABIT_TAGS[0].id);

  const { scrollYProgress } = useScroll({
    target: parallaxRef,
    offset: ['start end', 'end start'],
  });

  const windowImageY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [26, -26]);
  const quoteY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [-14, 18]);

  const activeHabit = LITTLE_HABIT_TAGS.find((h) => h.id === activeHabitId) || LITTLE_HABIT_TAGS[0];

  return (
    <PageShell
      stationCode="02"
      kicker="Chhoti Baatein, Gehre Ehsaas"
      title="Woh chhoti details jo dil mein reh gayin"
      subtitle="Zyadatar koi ek badi baat yaad nahi rehti. Yaad rehti hai beech baat mein aayi woh hasi, woh shaam ki walk, aur kisi ke saath hone ka halka sa sukoon."
    >
      {/* Authentic Classical Sher — Momin Khan Momin + Personal Diary Intro */}
      <div className="mb-14 space-y-8 sm:mb-16">
        <ClassicalSher sher={CLASSICAL_SHERS.momin} musicMode="poetry" />

        <motion.div
          data-music-mode="reading"
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-2xl border-l-2 border-[#D8BC91] pl-5 sm:pl-7"
        >
          <p className="text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
            {DIARY_PASSAGES.page2Intro.kicker}
          </p>
          <p className="mt-3 font-serif text-xl leading-[1.75] text-[#29252A] sm:text-[1.35rem]">
            {DIARY_PASSAGES.page2Intro.text}
          </p>
          <p className="mt-3 font-hand text-xl text-[#632D3B]">
            {DIARY_PASSAGES.page2Intro.whisper}
          </p>
        </motion.div>
      </div>

      {/* Editorial Narrative Grid: Observations + Parallax Train Window */}
      <section
        ref={parallaxRef}
        data-music-mode="reading"
        aria-label={`${NAMES.recipient} ke baare mein chhoti baatein`}
        className="grid gap-10 lg:grid-cols-12 lg:gap-12"
      >
        {/* Left Column: Staggered Story Cards */}
        <div className="space-y-6 lg:col-span-7">
          {OBSERVATIONS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="paper-texture rounded-2xl border border-[#D8BC91]/45 p-6 shadow-[0_18px_40px_-28px_rgba(41,37,42,0.22)] transition-shadow hover:shadow-[0_22px_44px_-24px_rgba(99,45,59,0.22)] sm:p-8"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
                  {item.chapter}
                </span>
                <span className="rounded-full bg-[#D9A5A5]/22 px-3 py-0.5 text-[11px] font-medium text-[#632D3B]">
                  {item.tag}
                </span>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#29252A] sm:text-3xl">
                {item.title}
              </h2>
              <p className="mt-1 font-serif text-base italic text-[#632D3B]/85">
                {item.hindiAccent}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#29252A]/85 sm:text-base">
                {item.body}
              </p>

              {item.placeholderText ? (
                <PlaceholderSlot
                  label="Personal Aadat / Joke Placeholder"
                  text={item.placeholderText}
                  className="mt-5"
                />
              ) : (
                <p className="mt-5 border-l-2 border-[#D8BC91] pl-3.5 font-hand text-xl leading-snug text-[#632D3B]">
                  {item.handNote}
                </p>
              )}
            </motion.article>
          ))}
        </div>

        {/* Right Column: Sticky / Parallax Real Unsplash Train Window */}
        <div className="space-y-8 lg:col-span-5 lg:pt-6">
          <motion.div style={{ y: windowImageY }} className="lg:sticky lg:top-28">
            <EditorialImage
              media={UNSPLASH_MEDIA.trainWindow}
              sizes="(max-width: 1023px) 100vw, 40vw"
              aspectClass="aspect-[4/5]"
              caption="Stations ke beech ki woh baatein hamesha chhoti lagti thin."
              className="border border-[#D8BC91]/45 shadow-lg"
            />

            <motion.div style={{ y: quoteY }} className="mt-7">
              <div className="rounded-2xl border border-[#D8BC91]/50 bg-[#FFFDF9] p-6 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#B59564] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ek Sachchi Baat</span>
                </div>
                <p className="font-serif text-xl italic leading-relaxed text-[#29252A]">
                  “Pata hi nahi chalta ki kab koi tumhara favourite insaan ban jaata hai — jab
                  tak tum unki sabse chhoti aadaton par gaur karne na lago.”
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Cute Interactive Pocket Jar: Little Quirks & Things */}
      <section
        aria-labelledby="little-habits-heading"
        className="mt-16 rounded-3xl border border-[#D8BC91]/55 bg-[#FFFDF9] p-6 shadow-sm sm:mt-20 sm:p-9"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
              Pyaare Pocket Notes
            </span>
            <h2
              id="little-habits-heading"
              className="mt-1.5 font-serif text-2xl font-semibold text-[#29252A] sm:text-3xl"
            >
              Kisi ek chhoti baat par tap karke dekho
            </h2>
          </div>
          <span className="font-hand text-xl text-[#632D3B]">
            Chhoti-chhoti baatein, jo sach mein pyaari lagti hain
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5" role="tablist" aria-label={`${NAMES.recipient} ki chhoti aadatein`}>
          {LITTLE_HABIT_TAGS.map((habit) => {
            const selected = habit.id === activeHabitId;
            return (
              <button
                key={habit.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveHabitId(habit.id)}
                className={`min-h-10 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                  selected
                    ? 'border-[#632D3B] bg-[#632D3B] text-[#FFF8F0] shadow-sm'
                    : 'border-[#D8BC91]/65 bg-[#FFF8F0] text-[#29252A] hover:border-[#632D3B]/45 hover:bg-[#F7EFE5]'
                }`}
              >
                {habit.pill}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeHabit.id}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="mt-5 rounded-2xl border border-[#D8BC91]/45 bg-[#FFF8F0] px-5 py-4"
            role="tabpanel"
          >
            <p className="font-hand text-2xl leading-snug text-[#632D3B] sm:text-[1.6rem]">
              “{activeHabit.note}”
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Interactive Flip Polaroids Gallery (Real Unsplash + Personal Placeholders) */}
      <section
        data-music-mode="ambience"
        aria-labelledby="keepsakes-heading"
        className="mt-16 border-t border-[#D8BC91]/40 pt-14 sm:mt-20"
      >
        <div className="mb-10 max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
            Asli Yaadein · Kisi Bhi Card Ko Palat Kar Dekho
          </p>
          <h2
            id="keepsakes-heading"
            className="mt-2 font-serif text-3xl font-semibold text-[#29252A] sm:text-4xl"
          >
            Kuch jhalak, aur tumhari apni jagah
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#6A5D63] sm:text-base">
            Kisi bhi polaroid par tap karke peechhe ka note padho — aur wahan woh jagah bhi
            rakhi hai jahan {NAMES.sender} tum dono ke asli metro stations, park walks aur photos laga
            sakta hai.
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">
          {POLAROID_CARDS.map((card, index) => (
            <motion.div
              key={card.id}
              initial={prefersReduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: index * 0.08 }}
            >
              <FlipPolaroid
                media={UNSPLASH_MEDIA[card.mediaKey]}
                title={card.title}
                caption={card.caption}
                backTitle={card.backTitle}
                backNote={card.backNote}
                placeholderLabel={card.placeholderLabel}
                placeholderText={card.placeholderText}
                tiltClass={card.tiltClass}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Next Station CTA */}
      <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#D8BC91]/50 bg-[#F7EFE5]/70 p-6 sm:mt-20 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#632D3B] uppercase">
            Agla Stop · Station 03
          </span>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#29252A]">
            Kuch Alfaaz Tumhare Naam
          </h3>
          <p className="mt-1 text-sm text-[#6A5D63]">
            Kuch seedhe dil se nikli lines — thodi masti, thodi khamoshi, aur poori sachchai.
          </p>
        </div>

        <Link
          to="/kuch-alfaaz"
          className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full bg-[#632D3B] px-6 py-3 text-sm font-medium text-[#FFF8F0] shadow-sm transition-colors hover:bg-[#4A1F2B]"
        >
          <span>Shayari Padho</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </PageShell>
  );
}
