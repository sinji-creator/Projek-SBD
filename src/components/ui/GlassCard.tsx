'use client';

import React from 'react';
import { motion } from 'motion/react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  elevation?: 'low' | 'base' | 'high';
  glow?: 'none' | 'gold' | 'cyan';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  elevation = 'base',
  glow = 'none',
  onClick,
}) => {
  const surfaceClasses = {
    low: 'bg-[#1b1b1d] border border-white/[0.05]',
    base: 'bg-[#201f21] border border-white/[0.07]',
    high: 'bg-[#2a2a2c] border border-white/[0.09]',
  }[elevation];

  if (onClick) {
    return (
      <motion.div
        onClick={onClick}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className={`relative overflow-hidden rounded-2xl shadow-[0_10px_28px_-8px_rgba(0,0,0,0.55)] transition-colors duration-200 cursor-pointer hover:border-[#f5b700]/35 ${surfaceClasses} ${className}`}
      >
        {glow === 'gold' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#f5b700]/10 blur-3xl"
          />
        )}
        {glow === 'cyan' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#00d4ec]/10 blur-3xl"
          />
        )}
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl shadow-[0_10px_28px_-8px_rgba(0,0,0,0.55)] transition-colors duration-200 ${surfaceClasses} ${className}`}
    >
      {glow === 'gold' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#f5b700]/10 blur-3xl"
        />
      )}
      {glow === 'cyan' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#00d4ec]/10 blur-3xl"
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
