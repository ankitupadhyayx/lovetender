import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Check, Copy, Sparkles, Stamp, SunMedium } from 'lucide-react';
import BotanicalBloom from '../components/ui/BotanicalBloom';
import DuskLightCanvas from '../components/ui/DuskLightCanvas';
import ResponsivePhoto from '../components/ui/ResponsivePhoto';
import { QUESTION_RESPONSES, SHAYARI_CARDS, STATIONS } from '../data/journeyData';
import { UNSPLASH_MEDIA } from '../data/unsplashMedia';
import { useJourney } from '../context/JourneyContext';

export default function Page5Question() {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(null);
  const [personalNote, setPersonalNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [benchNoteOpen, setBenchNoteOpen] = useState(false);

  const { visitedIds, favouriteShayariIds, setPassportOpen } = useJourney();
  const favouritePoem = SHAYARI_CARDS.find((c) => favouriteShayariIds.includes(c.id)) || null;

  const selectedResponse = QUESTION_RESPONSES.find((r) => r.id === selectedId) || null;

  const handleCopyReply = async () => {
    if (!selectedResponse) return;
    const messageLines = [
      `Hey Hardik — maine "Ek Chhota Sa Safar" padh liya.`,
      `Meri sachchi baat: "${selectedResponse.label}"`,
    ];
    if (personalNote.trim()) {
      messageLines.push(`Ek chhota sa note: ${personalNote.trim()}`);
    }
    try {
      await navigator.clipboard.writeText(messageLines.join('\n\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F0]">
      {/* Dusk / Sunset Park Atmospheric Hero Banner (responsive Unsplash mobile + desktop) */}
      <section
        data-music-mode="ambience"
        className="relative flex min-h-[58vh] items-end overflow-hidden bg-[#29252A] pt-28 pb-20 text-[#FFF8F0] sm:min-h-[64vh] sm:pb-24"
      >
        <motion.div
          initial={prefersReduced ? false : { scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full"
        >
          <ResponsivePhoto
            media={UNSPLASH_MEDIA.page5SunsetHero}
            isHero
            priority
            sizes="100vw"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#29252A]/88 via-[#29252A]/42 to-[#29252A]/62" />
        <DuskLightCanvas />
        <div className="film-grain pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8BC91]/55 bg-[#29252A]/60 px-3.5 py-1 text-[11px] font-medium tracking-[0.22em] text-[#D8BC91] uppercase backdrop-blur-sm">
              <SunMedium className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Station 05 · Shaam Ka Park</span>
            </div>

            {/* Cute subtle interactive park bench whisper */}
            <button
              type="button"
              onClick={() => setBenchNoteOpen((o) => !o)}
              aria-expanded={benchNoteOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF8F0]/28 bg-[#29252A]/55 px-3 py-1 text-[11px] text-[#FFF8F0]/90 backdrop-blur-sm transition-colors hover:border-[#D8BC91]/70 hover:text-[#D8BC91]"
            >
              <Sparkles className="h-3 w-3 text-[#D8BC91]" aria-hidden="true" />
              <span>{benchNoteOpen ? 'Bench note band karo' : 'Park bench wala note'}</span>
            </button>
          </div>

          <AnimatePresence>
            {benchNoteOpen && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="mt-3 max-w-md rounded-xl border border-[#D8BC91]/45 bg-[#29252A]/82 px-4 py-2.5 font-hand text-xl text-[#FFF8F0] backdrop-blur-md"
              >
                “Tumhare saath baithkar waqt ka pata hi nahi chalta — aaj bhi meri favourite jagah.”
              </motion.p>
            )}
          </AnimatePresence>

          <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] text-[#FFF8F0] drop-shadow-sm sm:text-6xl">
            Bas ek chhota sa sawaal.
          </h1>
        </div>
      </section>

      {/* Main Confession & Thoughtful Reflection Section */}
      <div
        data-music-mode="confession"
        className="relative z-20 mx-auto -mt-10 max-w-3xl px-5 pb-20 sm:px-8 sm:pb-28"
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="paper-texture rounded-3xl border border-[#D8BC91]/65 p-6 shadow-[0_26px_60px_-28px_rgba(41,37,42,0.2)] sm:p-12"
        >
          <p className="font-serif text-2xl leading-relaxed text-[#29252A] sm:text-3xl">
            Anshika, hamare metro safaron, un meethi-si nok-jhok aur park ki shaant shaamon ke
            beech kahin na kahin tum mere liye itni khaas ban gayin jitna main seedhe shabdon mein
            keh hi nahi paaya.
          </p>

          <p className="mt-5 text-base leading-relaxed text-[#6A5D63]">
            Main tumpar koi bojh nahi daalna chahta, na hi tumhe sochne se pehle koi jawab dene ko
            kehna chahta hoon. Hamari dosti pehle se hi mere liye bahut keemti hai. Bas dil se,
            poore sammaan ke saath ek chhota sa sawaal poochhna tha:
          </p>

          <blockquote className="my-8 border-l-2 border-[#632D3B] pl-5 font-serif text-2xl italic leading-snug text-[#632D3B] sm:text-3xl">
            “Jab tum hamare is rishte ko dekhti ho, toh tumhara dil kya mehsoos karta hai — aur
            jab bhi tum ready ho, kya hum aaraam se iske baare mein sachchi baat kar sakte hain?”
          </blockquote>

          {/* Meaningful Reflection Choices */}
          <div className="mt-8">
            <p className="mb-3 text-[11px] font-semibold tracking-[0.2em] text-[#6A5D63] uppercase">
              Jo dil se sach lage wahi chuno (koi jaldi nahi, koi pressure nahi)
            </p>

            <div className="space-y-3" role="radiogroup" aria-label="Tumhara sachcha jawab">
              {QUESTION_RESPONSES.map((option) => {
                const selected = selectedId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSelectedId(option.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all sm:p-5 ${
                      selected
                        ? 'border-[#632D3B] bg-[#632D3B] text-[#FFF8F0] shadow-md'
                        : 'border-[#D8BC91]/60 bg-[#FFF8F0]/75 text-[#29252A] hover:border-[#632D3B]/45 hover:bg-[#F7EFE5]'
                    }`}
                  >
                    <div className="font-serif text-lg font-semibold sm:text-xl">
                      {option.label}
                    </div>
                    <div
                      className={`mt-1 text-xs ${
                        selected ? 'text-[#FFF8F0]/80' : 'text-[#6A5D63]'
                      }`}
                    >
                      {option.sublabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gentle Botanical Bloom, Journey Keepsake & Closing Affirmation */}
          <AnimatePresence mode="wait">
            {selectedResponse && (
              <motion.div
                key={selectedResponse.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="mt-10 border-t border-[#D8BC91]/45 pt-8 text-center"
                role="status"
                aria-live="polite"
              >
                <BotanicalBloom className="mb-2" />

                <h2 className="font-serif text-2xl font-semibold text-[#632D3B] sm:text-3xl">
                  {selectedResponse.closingTitle}
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#29252A]/85 sm:text-base">
                  {selectedResponse.closingMessage}
                </p>

                {/* Cute Journey Keepsake Summary */}
                <div className="mx-auto mt-7 flex max-w-lg flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPassportOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BC91]/70 bg-[#FFF8F0] px-3.5 py-1.5 text-xs font-medium text-[#632D3B] transition-colors hover:bg-[#F7EFE5]"
                  >
                    <Stamp className="h-3.5 w-3.5 text-[#B59564]" aria-hidden="true" />
                    <span>
                      Stamps Mile: {visitedIds.length}/{STATIONS.length}
                    </span>
                  </button>

                  {favouritePoem && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BC91]/70 bg-[#FFF8F0] px-3.5 py-1.5 text-xs font-medium text-[#632D3B]">
                      <Bookmark className="h-3.5 w-3.5 fill-[#632D3B]" aria-hidden="true" />
                      <span>Favourite: “{favouritePoem.title}”</span>
                    </span>
                  )}
                </div>

                {/* Optional Private Keepsake Reply Builder */}
                <div className="mx-auto mt-7 max-w-lg rounded-2xl border border-[#D8BC91]/55 bg-[#FFF8F0] p-5 text-left">
                  <label
                    htmlFor="anshika-reply-note"
                    className="block text-[11px] font-semibold tracking-[0.18em] text-[#6A5D63] uppercase"
                  >
                    Optional Private Note (sirf tumhare phone mein rahega jab tak copy na karo)
                  </label>
                  <textarea
                    id="anshika-reply-note"
                    rows={3}
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Agar baad mein Hardik ko kuch likhkar bhejna ho toh yahan likh sakti ho..."
                    className="mt-2.5 w-full resize-none rounded-xl border border-[#D8BC91]/60 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#29252A] placeholder:text-[#6A5D63]/60 focus:border-[#632D3B] focus:outline-none"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#6A5D63]">
                      Jab mann kare tab copy karke bhej dena.
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyReply}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#632D3B] px-4 py-2 text-xs font-medium text-[#FFF8F0] transition-colors hover:bg-[#4A1F2B]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copy ho gaya</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Message copy karo</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Quiet Closing Sign-off */}
        <div className="mt-12 text-center">
          <p className="font-hand text-3xl text-[#632D3B]">
            Mere saath yeh chhota sa safar poora karne ke liye dil se shukriya, Anshika.
          </p>
          <p className="mt-2 text-xs tracking-[0.2em] text-[#6A5D63] uppercase">
            Hardik Upadhyay
          </p>
        </div>
      </div>
    </div>
  );
}
