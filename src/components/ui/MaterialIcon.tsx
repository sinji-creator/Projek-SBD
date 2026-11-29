'use client';

import React from 'react';

interface MaterialIconProps {
  name: string;
  className?: string;
  filled?: boolean;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  className = 'text-[20px]',
  filled = false,
}) => {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined select-none leading-none inline-flex items-center justify-center ${className}`}
      style={
        filled
          ? { fontVariationSettings: "'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24" }
          : { fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }
      }
    >
      {name}
    </span>
  );
};
