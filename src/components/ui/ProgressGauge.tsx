import React from 'react';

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
      <div
        className={`h-full rounded-full transition-all duration-500 ${barClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
