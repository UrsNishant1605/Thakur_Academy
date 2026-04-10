'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  accentColor?: 'indigo' | 'gold' | 'emerald' | 'rose' | 'cyan';
  delay?: number;
  hover?: boolean;
}

const accentMap = {
  indigo: {
    border: 'hover:border-indigo-500/30',
    glow: 'hover:shadow-indigo-500/20',
    line: 'from-transparent via-indigo-500/40 to-transparent',
  },
  gold: {
    border: 'hover:border-gold-500/30',
    glow: 'hover:shadow-gold-500/20',
    line: 'from-transparent via-gold-500/40 to-transparent',
  },
  emerald: {
    border: 'hover:border-emerald-500/30',
    glow: 'hover:shadow-emerald-500/20',
    line: 'from-transparent via-emerald-500/40 to-transparent',
  },
  rose: {
    border: 'hover:border-rose-500/30',
    glow: 'hover:shadow-rose-500/20',
    line: 'from-transparent via-rose-500/40 to-transparent',
  },
  cyan: {
    border: 'hover:border-cyan-500/30',
    glow: 'hover:shadow-cyan-500/20',
    line: 'from-transparent via-cyan-500/40 to-transparent',
  },
};

export default function GlassCard({
  children,
  className = '',
  accentColor = 'indigo',
  delay = 0,
  hover = true,
}: GlassCardProps) {
  const accent = accentMap[accentColor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      className={`
        relative overflow-hidden rounded-2xl border border-white/10 p-6
        bg-navy-950/60 backdrop-blur-xl
        transition-all duration-300
        ${accent.border} ${accent.glow}
        ${className}
      `}
    >
      {/* Top accent line */}
      <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${accent.line}`} />

      {/* Subtle inner glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
