import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, BookText, CheckCircle2, ExternalLink, Loader2, Send, SunMedium } from 'lucide-react';
import BotanicalBloom from '../components/ui/BotanicalBloom';
import ClassicalSher from '../components/ui/ClassicalSher';
import DuskLightCanvas from '../components/ui/DuskLightCanvas';
import ResponsivePhoto from '../components/ui/ResponsivePhoto';
import {
  CLASSICAL_SHERS,
  FINAL_QUESTION_COPY,
  LITERARY_NOTES,
} from '../data/journeyData';
import { UNSPLASH_MEDIA } from '../data/unsplashMedia';
import { MAX_MESSAGE_LENGTH, sendAnswerNotification } from '../services/emailService';
import { NAMES } from '../config/names';

export default function Page5Question() {
  const prefersReduced = useReducedMotion();

  const [selectedAnswer, setSelectedAnswer] = useState(null); // null | 'YES' | 'NO'
  const [personalMessage, setPersonalMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [feedback, setFeedback] = useState('');
  const [receipt, setReceipt] = useState(null); // { submissionId, submittedAt, answer }
  const [notesOpen, setNotesOpen] = useState(false);

  // Synchronous mutex to guard against rapid double-click duplicate submissions
  const submitLockRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitLockRef.current || status === 'success') return;

    if (selectedAnswer !== 'YES' && selectedAnswer !== 'NO') {
      setStatus('error');
      setFeedback('Pehle Haan ya Nahi mein se apna jawab chuno.');
      return;
    }

    submitLockRef.current = true;
    setStatus('submitting');
    setFeedback('');

    const result = await sendAnswerNotification({
      answer: selectedAnswer,
      message: personalMessage,
      honeypot,
    });

    if (result.ok) {
      setReceipt({
        submissionId: result.submissionId,
        submittedAt: result.submittedAt,
        answer: result.answer,
      });
      setStatus('success');
      setFeedback('');
      // Keep lock engaged after confirmed successful send to block duplicate submits
      return;
    }

    // Release lock cleanly on failure so recipient can retry with answer & message preserved
    submitLockRef.current = false;
    setStatus('error');

    if (result.reason === 'NOT_CONFIGURED') {
      const missingList = result.missingKeys?.join(', ') || 'VITE_EMAILJS_*';
      setFeedback(
        `EmailJS setup incomplete hai. Root .env mein sahi values set karo: ${missingList}`
      );
    } else if (result.reason === 'THROTTLED') {
      setFeedback(
        `Please thoda wait karo (${result.retryAfterSec}s) aur phir dobara try karo.`
      );
    } else if (result.reason === 'INVALID_ANSWER') {
      setFeedback('Pehle Haan ya Nahi mein se apna jawab chuno.');
    } else {
      setFeedback(FINAL_QUESTION_COPY.failureMessage);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F0]">
      {/* Dusk / Sunset Park Atmospheric Banner */}
      <section
        data-music-mode="ambience"
        className="relative flex min-h-[48vh] items-end overflow-hidden bg-[#29252A] pt-28 pb-20 text-[#FFF8F0] sm:min-h-[54vh] sm:pb-24"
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

        <div className="absolute inset-0 bg-gradient-to-t from-[#29252A]/88 via-[#29252A]/44 to-[#29252A]/62" />
        <DuskLightCanvas />
        <div className="film-grain pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative z-10 mx-auto w-full max-w-3xl px-5 text-center sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8BC91]/55 bg-[#29252A]/60 px-3.5 py-1 text-[11px] font-medium tracking-[0.22em] text-[#D8BC91] uppercase backdrop-blur-sm">
            <SunMedium className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Station 05 · Final Surprise</span>
          </div>
        </div>
      </section>

      <div className="relative z-20 mx-auto -mt-12 max-w-xl px-4 pb-24 sm:px-6 sm:pb-28">
        {/* Authentic Classical Couplet — Mirza Ghalib (softly ducks music before final confession) */}
        <ClassicalSher
          sher={CLASSICAL_SHERS.ghalib}
          musicMode="poetry"
          compact
          className="mb-8 shadow-[0_24px_54px_-28px_rgba(41,37,42,0.28)]"
        />

        {/* Minimal Romantic Final Question Screen */}
        <motion.section
          data-music-mode="confession"
          aria-labelledby="final-question-heading"
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="paper-texture rounded-3xl border border-[#D8BC91]/70 px-6 py-9 text-center shadow-[0_28px_64px_-28px_rgba(99,45,59,0.22)] sm:px-10 sm:py-12"
        >
          <AnimatePresence mode="wait">
            {status !== 'success' ? (
              <motion.form
                key="answer-form"
                onSubmit={handleSubmit}
                noValidate
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? false : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-7"
              >
                <div>
                  <h1
                    id="final-question-heading"
                    className="font-hand text-3xl font-medium text-[#632D3B] sm:text-4xl"
                  >
                    {FINAL_QUESTION_COPY.heading}
                  </h1>
                  <p className="mt-3 font-serif text-3xl font-semibold leading-snug text-[#29252A] sm:text-[2.25rem]">
                    {FINAL_QUESTION_COPY.question}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#6A5D63] sm:text-base">
                    {FINAL_QUESTION_COPY.supporting}
                  </p>
                </div>

                {/* Two Equal, Respectful Response Buttons */}
                <div
                  role="radiogroup"
                  aria-label="Apna jawab chuno"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedAnswer === 'YES'}
                    disabled={status === 'submitting'}
                    onClick={() => {
                      setSelectedAnswer('YES');
                      if (status === 'error') {
                        setStatus('idle');
                        setFeedback('');
                      }
                    }}
                    className={`min-h-14 rounded-2xl border px-5 py-3.5 text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#632D3B] disabled:opacity-60 ${selectedAnswer === 'YES'
                      ? 'border-[#632D3B] bg-[#632D3B] text-[#FFF8F0] shadow-md'
                      : 'border-[#D8BC91]/75 bg-[#FFF8F0] text-[#29252A] hover:border-[#632D3B]/55 hover:bg-[#F7EFE5]'
                      }`}
                  >
                    {FINAL_QUESTION_COPY.yesLabel}
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={selectedAnswer === 'NO'}
                    disabled={status === 'submitting'}
                    onClick={() => {
                      setSelectedAnswer('NO');
                      if (status === 'error') {
                        setStatus('idle');
                        setFeedback('');
                      }
                    }}
                    className={`min-h-14 rounded-2xl border px-5 py-3.5 text-base font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#632D3B] disabled:opacity-60 ${selectedAnswer === 'NO'
                      ? 'border-[#29252A] bg-[#29252A] text-[#FFF8F0] shadow-md'
                      : 'border-[#D8BC91]/75 bg-[#FFF8F0] text-[#29252A] hover:border-[#29252A]/45 hover:bg-[#F7EFE5]'
                      }`}
                  >
                    {FINAL_QUESTION_COPY.noLabel}
                  </button>
                </div>

                {/* Small Optional Textarea */}
                <div className="text-left">
                  <label
                    htmlFor="recipient-optional-message"
                    className="mb-2 block text-xs font-medium text-[#6A5D63]"
                  >
                    {FINAL_QUESTION_COPY.messageLabel}
                  </label>
                  <textarea
                    id="recipient-optional-message"
                    rows={3}
                    maxLength={MAX_MESSAGE_LENGTH}
                    disabled={status === 'submitting'}
                    value={personalMessage}
                    onChange={(e) => setPersonalMessage(e.target.value)}
                    placeholder={FINAL_QUESTION_COPY.messagePlaceholder}
                    className="w-full resize-none rounded-2xl border border-[#D8BC91]/65 bg-[#FFFDF9] px-4 py-3 text-sm leading-relaxed text-[#29252A] placeholder:text-[#6A5D63]/55 focus:border-[#632D3B] focus:outline-none disabled:opacity-60"
                  />
                  {personalMessage.length > 0 && (
                    <div className="mt-1 text-right font-mono text-[10px] text-[#6A5D63]/70">
                      {personalMessage.length} / {MAX_MESSAGE_LENGTH}
                    </div>
                  )}
                </div>

                {/* Hidden Honeypot Anti-Bot Field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website-field">Leave blank</label>
                  <input
                    id="website-field"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Error Feedback (keeps selected answer & message intact) */}
                <AnimatePresence>
                  {status === 'error' && feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      role="alert"
                      className="flex items-center justify-center gap-2 rounded-2xl border border-[#D9A5A5]/70 bg-[#FFF0EE] px-4 py-3 text-xs font-medium text-[#632D3B]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{feedback}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Primary Submit Button */}
                <button
                  type="submit"
                  disabled={status === 'submitting' || !selectedAnswer}
                  className="inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full bg-[#632D3B] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#FFF8F0] shadow-md transition-all hover:bg-[#4A1F2B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{FINAL_QUESTION_COPY.submittingLabel}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>{FINAL_QUESTION_COPY.submitLabel}</span>
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              /* Confirmed EmailJS Success State */
              <motion.div
                key="success-state"
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                role="status"
                aria-live="polite"
                className="space-y-4 py-3"
              >
                <BotanicalBloom />

                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BC91]/60 bg-[#FFF8F0] px-3.5 py-1 text-[11px] font-medium text-[#632D3B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#6E8B66]" aria-hidden="true" />
                  <span>
                    {receipt?.answer === 'YES' ? 'Haan! ❤️' : 'Nahi... 🙈'}
                  </span>
                </div>

                <h2 className="font-serif text-3xl font-semibold leading-snug text-[#632D3B] sm:text-4xl">
                  {FINAL_QUESTION_COPY.successHeading}
                </h2>

                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#29252A]/85 sm:text-base">
                  {receipt?.answer === 'YES'
                    ? FINAL_QUESTION_COPY.yesFollowUp
                    : FINAL_QUESTION_COPY.noFollowUp}
                </p>

                {receipt && (
                  <p className="pt-2 font-mono text-[10px] tracking-wide text-[#6A5D63]/75">
                    ID: {receipt.submissionId} · {receipt.submittedAt}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Quiet Closing Credit & Understated Literary Notes */}
        <div className="mt-10 text-center">
          <p className="font-serif text-xs tracking-[0.2em] text-[#6A5D63] uppercase">
            {NAMES.senderFull} · Sirf {NAMES.recipientNick} Ke Liye
          </p>

          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-expanded={notesOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BC91]/45 bg-[#FFFDF9]/80 px-3.5 py-1 text-[10px] font-medium tracking-[0.16em] text-[#6A5D63] uppercase transition-colors hover:border-[#632D3B]/35 hover:text-[#632D3B]"
            >
              <BookText className="h-3 w-3 opacity-75" aria-hidden="true" />
              <span>{notesOpen ? 'Literary Notes chhupao' : 'Literary Notes'}</span>
            </button>

            <AnimatePresence>
              {notesOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.28 }}
                  className="w-full overflow-hidden"
                >
                  <div className="rounded-2xl border border-[#D8BC91]/40 bg-[#FFFDF9]/90 px-5 py-4 text-left">
                    <ul className="space-y-3">
                      {LITERARY_NOTES.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8BC91]/25 pb-2.5 last:border-b-0 last:pb-0"
                        >
                          <div className="max-w-xs">
                            <span className="block text-[11px] font-semibold text-[#632D3B]">
                              {item.label}
                            </span>
                            <span className="block text-[11px] leading-relaxed text-[#6A5D63]">
                              {item.note}
                            </span>
                          </div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[#6A5D63] underline decoration-[#D8BC91] underline-offset-2 hover:text-[#632D3B]"
                          >
                            <span>{item.sourceLabel}</span>
                            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
