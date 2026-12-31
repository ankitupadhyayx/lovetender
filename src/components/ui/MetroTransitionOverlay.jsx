import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function MetroTransitionOverlay({ active, phase, destinationLabel = 'Station 02 · Chhoti Baatein' }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#29252A]"
            aria-hidden="true"
          >
            <p className="font-serif text-xl italic text-[#FFF8F0]">{destinationLabel}</p>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // phase: 'idle' | 'closing' | 'arrived' | 'opening'
  const doorsClosed = phase === 'closing' || phase === 'arrived';

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
          aria-hidden="true"
        >
          {/* Ambient golden headlight sweep across screen before doors meet */}
          <motion.div
            initial={{ x: '-110%', opacity: 0 }}
            animate={{ x: '115%', opacity: [0, 0.7, 0] }}
            transition={{ duration: 0.95, ease: 'easeInOut' }}
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#D8BC91]/35 to-transparent blur-2xl"
          />

          {/* Left Metro Sliding Door */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: doorsClosed ? '0%' : '-100%' }}
            transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 left-0 flex w-1/2 items-center justify-end border-r border-[#D8BC91]/55 bg-gradient-to-br from-[#35232A] via-[#29252A] to-[#1E1A1E] shadow-2xl"
          >
            {/* Brushed window glass panel */}
            <div className="mr-5 h-[56vh] w-[65%] max-w-[260px] rounded-2xl border border-[#D8BC91]/35 bg-gradient-to-b from-[#632D3B]/30 via-[#FFF8F0]/6 to-[#29252A]/60 p-4 backdrop-blur-sm">
              <div className="h-full w-full rounded-xl border border-[#FFF8F0]/10" />
            </div>
            <div className="h-full w-2 bg-gradient-to-b from-[#D8BC91]/40 via-[#D8BC91]/80 to-[#D8BC91]/40" />
          </motion.div>

          {/* Right Metro Sliding Door */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: doorsClosed ? '0%' : '100%' }}
            transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-start border-l border-[#D8BC91]/55 bg-gradient-to-bl from-[#35232A] via-[#29252A] to-[#1E1A1E] shadow-2xl"
          >
            <div className="h-full w-2 bg-gradient-to-b from-[#D8BC91]/40 via-[#D8BC91]/80 to-[#D8BC91]/40" />
            <div className="ml-5 h-[56vh] w-[65%] max-w-[260px] rounded-2xl border border-[#D8BC91]/35 bg-gradient-to-b from-[#632D3B]/30 via-[#FFF8F0]/6 to-[#29252A]/60 p-4 backdrop-blur-sm">
              <div className="h-full w-full rounded-xl border border-[#FFF8F0]/10" />
            </div>
          </motion.div>

          {/* Central Station Arrival Placard when doors lock shut */}
          <AnimatePresence>
            {phase === 'arrived' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex items-center justify-center px-6"
              >
                <div className="rounded-2xl border border-[#D8BC91]/60 bg-[#29252A]/95 px-8 py-5 text-center shadow-2xl backdrop-blur-md">
                  <div className="text-[10px] font-semibold tracking-[0.28em] text-[#D8BC91] uppercase">
                    Darwaze Khul Rahe Hain
                  </div>
                  <div className="mt-1.5 font-serif text-2xl font-medium text-[#FFF8F0] sm:text-3xl">
                    {destinationLabel}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
