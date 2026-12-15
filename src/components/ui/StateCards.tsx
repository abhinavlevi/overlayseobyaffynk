import React from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 sm:p-10 text-center space-y-4">
      {icon && (
        <div className="w-11 h-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex items-center justify-center mx-auto text-[var(--text-muted)]">
          {icon}
        </div>
      )}
      <div className="space-y-1.5 max-w-md mx-auto">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          {actionLabel} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          {actionLabel} <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We hit an unexpected issue loading this view. You can retry or return to a safe page.',
  onRetry,
  homeHref = '/',
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  homeHref?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 sm:p-10 text-center space-y-4 max-w-md mx-auto">
      <div
        className="w-11 h-11 rounded-xl border border-[var(--status-error-border)] bg-[var(--status-error-bg)] flex items-center justify-center mx-auto"
        style={{ color: 'var(--status-error)' }}
      >
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center justify-center gap-2.5 pt-1">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer"
          >
            Try again
          </button>
        )}
        <Link
          href={homeHref}
          className="px-4 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
