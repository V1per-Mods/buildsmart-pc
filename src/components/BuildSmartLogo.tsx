import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  compact?: boolean;
  subtitle?: string;
}

export const BuildSmartLogo: React.FC<Props> = ({ compact = false, subtitle }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <motion.div
        whileHover={{ scale: 1.08, rotate: 6 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="relative w-10 h-10 flex items-center justify-center shrink-0"
      >
        <div className="absolute inset-0 rounded-xl bg-cyan-400/25 blur-md animate-pulse-glow" />
        <svg viewBox="0 0 64 64" className="relative w-10 h-10 drop-shadow-[0_0_12px_rgba(0,229,255,0.55)]" fill="none">
          <defs>
            <linearGradient id="bsLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="52%" stopColor="#00FFA3" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="#0B1120" stroke="url(#bsLogoGrad)" strokeWidth="2.2" />
          <motion.path
            d="M32 9L52 20.5V43.5L32 55L12 43.5V20.5L32 9Z"
            stroke="url(#bsLogoGrad)"
            strokeWidth="2.6"
            fill="#0F172A"
            initial={{ pathLength: 0.7 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />
          <path
            d="M32 18L44 25V39L32 46L20 39V25L32 18Z"
            stroke="#00E5FF"
            strokeWidth="1.8"
            fill="url(#bsLogoGrad)"
            fillOpacity="0.16"
          />
          <motion.circle
            cx="32"
            cy="32"
            r="5.5"
            fill="#00FFA3"
            animate={{ scale: [1, 1.25, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path
            d="M32 9V18M32 46V55M12 20.5L20 25M44 39L52 43.5M52 20.5L44 25M20 39L12 43.5"
            stroke="#00E5FF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </motion.div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white via-cyan-200 to-emerald-300 bg-clip-text text-transparent">
              BuildSmart
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-cyan-400/15 text-cyan-300 border border-cyan-400/30">
              DEC 2026
            </span>
          </div>
          {subtitle && (
            <span className="text-[10px] tracking-[0.14em] text-slate-400 font-medium mt-1">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
