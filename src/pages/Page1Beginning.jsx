import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Headphones, Ticket } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import ResponsivePhoto from '../components/ui/ResponsivePhoto';
import { UNSPLASH_MEDIA } from '../data/unsplashMedia';

export default function Page1Beginning({ onStartJourney }) {
  const prefersReduced = useReducedMotion();
  const { isPlaying, togglePlay } = useAudio();

  return (
    <div
      data-music-mode="ambience"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#29252A] text-[#FFF8F0]"
    >
      {/* Full-screen responsive twilight metro platform image (portrait on mobile, landscape on desktop) */}
      <div className="absolute inset-0">
        <motion.div
          initial={prefersReduced ? false : { scale: 1.07 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          <ResponsivePhoto
            media={UNSPLASH_MEDIA.page1Hero}
            isHero
            priority
            sizes="100vw"
            imgClassName="object-center"
          />
        </motion.div>

        {/* Warm editorial gradient scrims for crisp readability on mobile & desktop */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#29252A]/72 via-[#29252A]/48 to-[#1B161A]/94" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#29252A]/84 via-[#29252A]/44 to-transparent" />
        <div className="film-grain pointer-events-none absolute inset-0 opacity-70" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pt-24 pb-10 sm:px-8 lg:px-10">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline & Atmospheric Intro */}
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#D8BC91]/45 bg-[#29252A]/55 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8BC91]" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#D8BC91] uppercase">
                Platform 01 · Sirf Anshika Ke Liye
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl font-semibold leading-[1.05] text-[#FFF8F0] sm:text-6xl lg:text-7xl"
            >
              Agli{' '}
              <span className="font-normal italic text-[#D9A5A5]">metro aane</span>{' '}
              se pehle.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28 }}
              className="mt-4 font-hand text-2xl text-[#D8BC91] sm:text-3xl"
            >
              Naye saal ki dehleez par, meri Chamak Challo Aashi —
            </motion.p>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="mt-2.5 max-w-xl text-base leading-relaxed text-[#FFF8F0]/88 sm:text-lg"
            >
              Bheed aur jaldi bhari shaamon mein kuch baatein hamesha adhoori reh jaati hain.
              Isliye ek shaant sa kona banaya hai — bilkul kisi personal diary ke pehle panne
              ki tarah, sirf kuch dil ki baatein kehne ke liye.
            </motion.p>

            {/* Primary CTA & Music Prompt */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.48 }}
              className="mt-7 flex flex-wrap items-center gap-3.5 sm:mt-8 sm:gap-4"
            >
              <button
                type="button"
                onClick={onStartJourney}
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#FFF8F0] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#29252A] shadow-lg transition-all hover:bg-[#D8BC91] hover:text-[#29252A] focus-visible:ring-2 focus-visible:ring-[#D8BC91]"
              >
                <span>Safar Shuru Karo</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              {!isPlaying && (
                <button
                  type="button"
                  data-audio-control="play"
                  onClick={togglePlay}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#FFF8F0]/30 bg-[#29252A]/50 px-5 py-3 text-xs font-medium tracking-wide text-[#FFF8F0]/90 backdrop-blur-sm transition-colors hover:border-[#D8BC91]/70 hover:text-[#D8BC91]"
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Halka music chalao</span>
                </button>
              )}
            </motion.div>
          </div>

          {/* Right Column: Interactive Metro Boarding Pass Card */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 26, rotate: 1 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <button
              type="button"
              onClick={onStartJourney}
              data-cursor="interactive"
              aria-label="Safar shuru karne ke liye boarding pass par tap karo"
              className="group relative block w-full text-left transition-transform duration-500 hover:-translate-y-1.5 hover:rotate-0 focus-visible:outline-none"
            >
              <div className="paper-texture relative overflow-hidden rounded-2xl border border-[#D8BC91]/75 p-5 text-[#29252A] shadow-2xl sm:p-7">
                {/* Side ticket notches */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#29252A]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full bg-[#29252A]"
                />

                <div className="flex items-center justify-between border-b border-dashed border-[#D8BC91]/70 pb-3.5">
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
                    <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ek Safar Ka Ticket</span>
                  </div>
                  <span className="rounded-full bg-[#632D3B]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#632D3B]">
                    WINDOW SEAT · 01
                  </span>
                </div>

                <div className="my-4 grid grid-cols-2 gap-4 sm:my-5">
                  <div>
                    <span className="block text-[10px] tracking-[0.18em] text-[#6A5D63] uppercase">
                      Kahan Se
                    </span>
                    <span className="mt-0.5 block font-serif text-2xl font-semibold text-[#29252A]">
                      Hardik
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] tracking-[0.18em] text-[#6A5D63] uppercase">
                      Kiske Naam
                    </span>
                    <span className="mt-0.5 block font-serif text-2xl font-semibold text-[#632D3B]">
                      Anshika
                    </span>
                  </div>
                </div>

                <p className="font-hand text-xl leading-snug text-[#632D3B]">
                  “Kuch shabd, kuch ehsaas, aur woh chhoti-chhoti baatein jo main aksar keh nahi
                  paata...”
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#D8BC91]/70 pt-3.5 text-xs text-[#6A5D63] sm:mt-5 sm:pt-4">
                  <span>Is ticket par tap karo</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#632D3B] transition-transform group-hover:translate-x-1">
                    Andar chalo <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Whisper — centered so bottom-left player & bottom-right Netlify badge stay clear */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-center gap-3 px-5 pb-20 text-center text-[11px] tracking-[0.16em] text-[#FFF8F0]/65 uppercase sm:px-8 sm:pb-8">
        <span>Koi jaldi nahi · Aaraam se padho</span>
        <span aria-hidden="true" className="hidden opacity-45 sm:inline">•</span>
        <span className="hidden sm:inline">5 Shaant Stops</span>
      </div>
    </div>
  );
}
