'use client';

import React, { useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';

interface ThemeToggleProps {
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    setAnimating(true);
    toggleTheme();
    setTimeout(() => setAnimating(false), 450);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      role="switch"
      aria-checked={!isDark}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`group relative inline-flex items-center rounded-full p-1 transition-all duration-500 cursor-pointer select-none border ${
        compact ? 'w-[54px] h-[28px]' : 'w-[64px] h-[32px]'
      } ${
        isDark
          ? 'bg-[#121318] border-white/[0.12] hover:border-white/25 shadow-inner'
          : 'bg-amber-50 border-amber-300/60 hover:border-amber-400 shadow-inner'
      } ${animating ? 'scale-95' : 'scale-100'}`}
    >
      {/* Background Celestial Details */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-full overflow-hidden pointer-events-none transition-opacity duration-500 ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="absolute top-1.5 right-3 w-1 h-1 rounded-full bg-white/70 transition-transform duration-500 group-hover:scale-125" />
        <span className="absolute bottom-2 right-5 w-0.5 h-0.5 rounded-full bg-white/50" />
        <span className="absolute top-3 right-6 w-0.5 h-0.5 rounded-full bg-emerald-300/70" />
      </span>

      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-full overflow-hidden pointer-events-none transition-opacity duration-500 ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="absolute top-2 left-3 w-2 h-1 rounded-full bg-amber-300/60" />
        <span className="absolute bottom-1.5 left-4 w-2.5 h-1 rounded-full bg-amber-200/70" />
      </span>

      {/* Sliding Thumb */}
      <span
        className={`relative z-10 flex items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          compact ? 'w-5 h-5' : 'w-6 h-6'
        } ${
          isDark
            ? 'translate-x-0 bg-[#f7f8f8] text-[#08090a] rotate-0'
            : `${compact ? 'translate-x-[24px]' : 'translate-x-[30px]'} bg-amber-400 text-amber-950 rotate-180`
        }`}
      >
        {isDark ? (
          /* Crescent Moon */
          <svg width={compact ? 11 : 13} height={compact ? 11 : 13} viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
          </svg>
        ) : (
          /* Sun */
          <svg width={compact ? 12 : 14} height={compact ? 12 : 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        )}
      </span>
    </button>
  );
};
