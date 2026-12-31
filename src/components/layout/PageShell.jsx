import { motion } from 'framer-motion';

export default function PageShell({
  stationCode,
  kicker,
  title,
  subtitle,
  children,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`min-h-screen bg-[#FFF8F0] pt-24 pb-16 sm:pt-32 sm:pb-24 ${className}`}
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {(stationCode || kicker || title) && (
          <header className="mb-12 max-w-2xl sm:mb-16">
            {(stationCode || kicker) && (
              <div className="mb-3 flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#632D3B] uppercase">
                {stationCode && (
                  <span className="rounded-full border border-[#D8BC91]/70 bg-[#FFFDF9] px-2.5 py-0.5 font-mono text-[10px] text-[#632D3B]">
                    Station {stationCode}
                  </span>
                )}
                {kicker && <span className="text-[#6A5D63]">{kicker}</span>}
              </div>
            )}

            {title && (
              <h1 className="font-serif text-4xl font-semibold leading-[1.08] text-[#29252A] sm:text-5xl lg:text-6xl">
                {title}
              </h1>
            )}

            {subtitle && (
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6A5D63] sm:text-lg">
                {subtitle}
              </p>
            )}

            <div className="mt-6 h-px w-20 bg-[#D8BC91]" aria-hidden="true" />
          </header>
        )}

        {children}
      </div>
    </motion.div>
  );
}
