'use client';

import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b700] ${
        checked ? 'bg-[#f5b700]' : 'bg-[#353437]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-6 w-6 rounded-full shadow-md transition-transform duration-200 ${
          checked
            ? 'translate-x-5 bg-[#0e0e10]'
            : 'translate-x-0 bg-[#d4c5ac]'
        }`}
      />
    </button>
  );
};
