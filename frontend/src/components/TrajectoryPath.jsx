import { motion } from 'framer-motion';

// The signature visual: an ascending trajectory line with a glowing "boost" dot
// riding along it, plus faint milestone markers. Used in the hero and dashboard.
export default function TrajectoryPath({ className = '', animateDot = true }) {
  return (
    <svg
      viewBox="0 0 800 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trajGrad" x1="0" y1="300" x2="800" y2="0">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFB454" stopOpacity="0.95" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* faint grid milestones */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={40 + i * 180}
          y1="20"
          x2={40 + i * 180}
          y2="280"
          stroke="#F5F3EE"
          strokeOpacity="0.05"
          strokeWidth="1"
        />
      ))}

      <path
        d="M 20 260 C 150 260, 180 190, 260 170 C 350 148, 380 90, 480 70 C 580 50, 620 40, 780 20"
        stroke="url(#trajGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        className="trajectory-path"
        filter="url(#glow)"
      />

      {animateDot && (
        <motion.circle
          r="7"
          fill="#FFB454"
          filter="url(#glow)"
          initial={{ offsetDistance: '0%' }}
          animate={{ offsetDistance: '100%' }}
          transition={{ duration: 2.6, ease: 'easeOut', delay: 0.3 }}
          style={{
            offsetPath:
              "path('M 20 260 C 150 260, 180 190, 260 170 C 350 148, 380 90, 480 70 C 580 50, 620 40, 780 20')",
          }}
        />
      )}
    </svg>
  );
}
