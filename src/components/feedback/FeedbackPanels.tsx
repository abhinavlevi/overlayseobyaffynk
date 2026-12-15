'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import type { ResolvedError } from '@/lib/errors/registry';

export function ActionAlert({
  error,
  onRetry,
  actionHref,
  actionLabel,
}: {
  error: Pick<ResolvedError, 'title' | 'message' | 'why' | 'nextStep' | 'retryable' | 'requestId'>;
  onRetry?: () => void;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-4 space-y-2 text-xs"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--status-error)' }} />
        <div className="flex-1 space-y-1">
          <div className="font-semibold" style={{ color: 'var(--status-error)' }}>
            {error.title}
          </div>
          <p className="text-[var(--text-primary)] leading-relaxed">{error.message}</p>
          {error.why && (
            <p className="text-[11px] text-[var(--text-secondary)]">
              <span className="font-medium">Why:</span> {error.why}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-secondary)]">
            <span className="font-medium">What to do:</span> {error.nextStep}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pl-6">
        <div className="flex items-center gap-2">
          {error.retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          )}
          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[11px] font-medium hover:border-[var(--border-strong)]"
            >
              {actionLabel}
            </Link>
          )}
        </div>
        {error.requestId && (
          <span className="font-mono text-[10px] text-[var(--text-muted)]">Ref: {error.requestId}</span>
        )}
      </div>
    </div>
  );
}

export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-[11px] mt-1" style={{ color: 'var(--status-error)' }}>
      {message}
    </p>
  );
}
