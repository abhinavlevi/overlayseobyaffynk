'use client';

import React, { useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';

interface ThemeToggleProps {
  compact?: boolean;
  /** Set to 'dark' when rendered inside an always-dark header (e.g. landing page). */
  surface?: 'auto' | 'dark';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false, surface = 'auto' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const [animating, setAnimating] = useState(false);

  const handleClick = () => {
    setAnimating(true);
    toggleTheme();
    setTimeout(() => setAnimating(false), 450);
  };

  const trackColors =
    surface === 'dark'
      ? isDark
        ? 'bg-[#141518] border-white/[0.12] hover:border-white/25'
        : 'bg-white/[0.14] border-white/25 hover:border-white/40'
      : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]';

  const thumbColors =
    surface === 'dark'
      ? 'bg-[#f7f8f8] text-[#08090a]'
      : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]';

  return (
    <button
      type="button"
      onClick={handleClick}
      role="switch"
      aria-checked={!isDark}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`group relative inline-flex items-center rounded-full p-1 transition-all duration-500 cursor-pointer select-none border ${
        compact ? 'w-[52px] h-[28px]' : 'w-[60px] h-[32px]'
      } ${trackColors} ${animating ? 'scale-95' : 'scale-100'}`}
    >
      {/* Subtle inactive-side glyph */}
      <span
        aria-hidden="true"
        className={`absolute right-2 flex items-center justify-center transition-opacity duration-300 ${
          isDark ? 'opacity-45 group-hover:opacity-75' : 'opacity-0'
        }`}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={surface === 'dark' ? 'text-[#f7f8f8]' : 'text-[var(--text-secondary)]'}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      </span>

      <span
        aria-hidden="true"
        className={`absolute left-2 flex items-center justify-center transition-opacity duration-300 ${
          isDark ? 'opacity-0' : 'opacity-45 group-hover:opacity-75'
        }`}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className={surface === 'dark' ? 'text-[#f7f8f8]' : 'text-[var(--text-secondary)]'}>
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
        </svg>
      </span>

      {/* Sliding Thumb */}
      <span
        className={`relative z-10 flex items-center justify-center rounded-full shadow-sm transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          compact ? 'w-[18px] h-[18px]' : 'w-[22px] h-[22px]'
        } ${thumbColors} ${
          isDark
            ? 'translate-x-0 rotate-0'
            : `${compact ? 'translate-x-[24px]' : 'translate-x-[28px]'} rotate-180`
        }`}
      >
        {isDark ? (
          <svg width={compact ? 10 : 12} height={compact ? 10 : 12} viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
          </svg>
        ) : (
          <svg width={compact ? 11 : 13} height={compact ? 11 : 13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        )}
      </span>
    </button>
  );
};
