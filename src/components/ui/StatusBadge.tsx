'use client';

import React from 'react';

export type BadgeTone = 'gold' | 'cyan' | 'emerald' | 'error' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  pulse?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  pulse = false,
  className = '',
}) => {
  const styles = {
    gold: 'bg-[#f5b700]/15 text-[#ffd88a] border border-[#f5b700]/25',
    cyan: 'bg-[#00d4ec]/15 text-[#80ecff] border border-[#00d4ec]/25',
    emerald: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
    error: 'bg-[#93000a]/40 text-[#ffb4ab] border border-[#ffb4ab]/25',
    neutral: 'bg-[#2a2a2c] text-[#d4c5ac] border border-white/[0.08]',
  }[tone];

  const dotColor = {
    gold: 'bg-[#f5b700]',
    cyan: 'bg-[#80ecff]',
    emerald: 'bg-emerald-400',
    error: 'bg-[#ffb4ab]',
    neutral: 'bg-[#9c8f78]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 ${styles} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColor} ${
          pulse ? 'animate-pulse' : ''
        }`}
      />
      <span>{label}</span>
    </span>
  );
};
