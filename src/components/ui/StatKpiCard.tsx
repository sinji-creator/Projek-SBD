'use client';

import React from 'react';
import { motion } from 'motion/react';
import { MaterialIcon } from './MaterialIcon';

interface StatKpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  badgeText: string;
  footerLeft: string;
  footerRight: string;
  iconName: string;
  tone?: 'gold' | 'cyan' | 'error' | 'neutral';
  active?: boolean;
}

export const StatKpiCard: React.FC<StatKpiCardProps> = ({
  title,
  value,
  unit,
  badgeText,
  footerLeft,
  footerRight,
  iconName,
  tone = 'neutral',
  active = false,
}) => {
  const toneStyles = {
    gold: {
      dot: 'bg-[#f5b700]',
      title: 'text-[#ffd88a]',
      iconBox: 'bg-[#f5b700]/15 text-[#f5b700]',
      value: 'text-[#f5b700]',
      badge: 'bg-[#f5b700] text-[#261a00] font-bold',
      footerRight: 'text-[#80ecff]',
      glow: 'bg-[#f5b700]/10',
    },
    cyan: {
      dot: 'bg-[#80ecff]',
      title: 'text-[#9c8f78]',
      iconBox: 'bg-[#00d4ec]/15 text-[#80ecff]',
      value: 'text-[#e5e1e4]',
      badge: 'bg-[#2a2a2c] text-[#80ecff]',
      footerRight: 'text-[#e5e1e4]',
      glow: 'bg-[#00d4ec]/10',
    },
    error: {
      dot: 'bg-[#ffb4ab]',
      title: 'text-[#ffb4ab]',
      iconBox: 'bg-[#93000a]/50 text-[#ffb4ab]',
      value: 'text-[#ffb4ab]',
      badge: 'bg-[#93000a] text-[#ffdad6] font-bold',
      footerRight: 'text-[#ffb4ab]',
      glow: 'bg-[#ffb4ab]/10',
    },
    neutral: {
      dot: 'bg-[#ffd88a]',
      title: 'text-[#9c8f78]',
      iconBox: 'bg-[#2a2a2c] text-[#ffd88a]',
      value: 'text-[#e5e1e4]',
      badge: 'bg-[#2a2a2c] text-[#80ecff]',
      footerRight: 'text-[#ffd88a]',
      glow: 'bg-[#ffd88a]/5',
    },
  }[tone];

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      className="relative overflow-hidden rounded-2xl bg-[#1b1b1d] border border-white/[0.06] p-5 flex flex-col justify-between gap-4 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.5)] hover:bg-[#201f21] hover:border-white/[0.12] transition-colors"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl ${toneStyles.glow}`}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${toneStyles.dot} ${
              active ? 'animate-pulse' : ''
            }`}
          />
          <span
            className={`text-[11px] font-semibold uppercase tracking-wider truncate ${toneStyles.title}`}
          >
            {title}
          </span>
        </div>
        <div
          className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${toneStyles.iconBox}`}
        >
          <MaterialIcon name={iconName} className="text-[20px]" />
        </div>
      </div>

      <div className="relative z-10 flex items-baseline justify-between gap-2 flex-wrap">
        <div className="flex items-baseline gap-1.5">
          <span className={`text-3xl lg:text-4xl font-bold tracking-tight tabular-nums ${toneStyles.value}`}>
            {value}
          </span>
          {unit && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9c8f78] whitespace-nowrap">
              {unit}
            </span>
          )}
        </div>
        <span
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 tabular-nums ${toneStyles.badge}`}
        >
          {badgeText}
        </span>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2 pt-3 border-t border-white/[0.06] text-xs">
        <span className="text-[#d4c5ac] truncate">{footerLeft}</span>
        <span className={`font-semibold whitespace-nowrap shrink-0 ${toneStyles.footerRight}`}>
          {footerRight}
        </span>
      </div>
    </motion.div>
  );
};
