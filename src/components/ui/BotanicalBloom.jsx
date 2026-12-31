import { motion, useReducedMotion } from 'framer-motion';

export default function BotanicalBloom({ className = '' }) {
  const prefersReduced = useReducedMotion();
  const petalAngles = [0, 51, 102, 154, 205, 257, 308];

  return (
    <div className={`inline-flex items-center justify-center ${className}`} aria-hidden="true">
      <svg viewBox="-56 -56 112 165" className="h-36 w-28 overflow-visible">
        {/* Stem */}
        <motion.path
          d="M 0 10 C 6 48 -6 76 0 104"
          fill="none"
          stroke="#7A8F73"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ pathLength: prefersReduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />

        {/* Leaves */}
        <motion.ellipse
          cx="11"
          cy="62"
          rx="11"
          ry="4.5"
          transform="rotate(-24 11 62)"
          fill="#8EA387"
          initial={{ scale: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.55 }}
        />
        <motion.ellipse
          cx="-10"
          cy="80"
          rx="10"
          ry="4"
          transform="rotate(22 -10 80)"
          fill="#8EA387"
          initial={{ scale: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.7 }}
        />

        {/* Petals */}
        {petalAngles.map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <motion.ellipse
              cx="0"
              cy="-22"
              rx="10.5"
              ry="19"
              fill={i % 2 === 0 ? '#D9A5A5' : '#E7C1C1'}
              stroke="#632D3B"
              strokeOpacity="0.22"
              strokeWidth="0.7"
              style={{ transformOrigin: '0px 0px' }}
              initial={{ scale: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.85,
                delay: 0.4 + i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </g>
        ))}

        {/* Inner golden stamen */}
        <motion.circle
          cx="0"
          cy="0"
          r="7.5"
          fill="#D8BC91"
          stroke="#632D3B"
          strokeWidth="0.8"
          strokeOpacity="0.35"
          initial={{ scale: prefersReduced ? 1 : 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.9 }}
        />
      </svg>
    </div>
  );
}
