'use client';

import React from 'react';
import { motion } from 'motion/react';

interface ProgressGaugeProps {
  percentage: number;
  tone?: 'gold' | 'cyan' | 'error' | 'emerald';
  heightClass?: string;
}

export const ProgressGauge: React.FC<ProgressGaugeProps> = ({
  percentage,
  tone = 'gold',
  heightClass = 'h-1.5',
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));

  const barClass = {
    gold: 'bg-gradient-to-r from-[#fbbc0e] to-[#f5b700]',
    cyan: 'bg-gradient-to-r from-[#00d4ec] to-[#80ecff]',
    error: 'bg-[#ffb4ab]',
    emerald: 'bg-emerald-400',
  }[tone];

  return (
    <div className={`w-full ${heightClass} rounded-full bg-[#0e0e10] overflow-hidden`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full rounded-full ${barClass}`}
      />
    </div>
  );
};
