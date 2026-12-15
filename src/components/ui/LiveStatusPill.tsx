'use client';

import React from 'react';

export function LiveStatusPill({
  message,
  detail,
  className = '',
}: {
  message: string;
  detail?: string;
  className?: string;
}) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 shadow-sm ${className}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--text-muted)] opacity-50" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--text-muted)]" />
      </span>
      <span className="text-xs font-medium tracking-tight live-status-shimmer">
        {message}
      </span>
      {detail && (
        <span className="text-[11px] font-mono text-[var(--text-muted)] hidden sm:inline">
          {detail}
        </span>
      )}
    </div>
  );
}
