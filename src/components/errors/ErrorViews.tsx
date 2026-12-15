'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Compass,
  Home,
  Lock,
  RefreshCw,
  ShieldAlert,
  WifiOff,
  Wrench,
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';

export function RetryButton({
  onRetry,
  loading = false,
  label = 'Try again',
}: {
  onRetry: () => void;
  loading?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onRetry}
      disabled={loading}
      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
    >
      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
      {label}
    </button>
  );
}

export function RecoveryActions({
  onRetry,
  retryLabel,
  showBack = true,
  showHome = true,
  primaryHref,
  primaryLabel,
  supportHref = 'mailto:support@affynk.com',
}: {
  onRetry?: () => void;
  retryLabel?: string;
  showBack?: boolean;
  showHome?: boolean;
  primaryHref?: string;
  primaryLabel?: string;
  supportHref?: string | null;
}) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
      {onRetry && <RetryButton onRetry={onRetry} label={retryLabel} />}
      {primaryHref && primaryLabel && (
        <Link
          href={primaryHref}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          {primaryLabel}
        </Link>
      )}
      {showHome && (
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
        >
          <Home className="w-3.5 h-3.5" /> Go to homepage
        </Link>
      )}
      {showBack && (
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Go back
        </button>
      )}
      {supportHref && (
        <a
          href={supportHref}
          className="inline-flex items-center justify-center px-3 py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          Contact support
        </a>
      )}
    </div>
  );
}

function StatusPageShell({
  code,
  icon,
  title,
  description,
  referenceId,
  children,
}: {
  code: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  referenceId?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="w-full max-w-xl mx-auto px-5 py-16 sm:py-24 text-center space-y-6">
      {/* Abstract Brand Discovery Frame */}
      <div
        aria-hidden="true"
        className="relative w-32 h-20 mx-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-center overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(var(--border-strong) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }}
        />
        <div className="relative z-10 flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] shadow-xs">
          <AffynkLogo size={18} variant="auto" />
          <span className="text-[var(--text-muted)]">{icon}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-mono text-[11px] text-[var(--text-muted)]">
          {code}
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md mx-auto">
          {description}
        </p>
      </div>

      {children}

      {referenceId && (
        <p className="font-mono text-[11px] text-[var(--text-muted)]">Reference ID: {referenceId}</p>
      )}
    </section>
  );
}

export function NotFoundView() {
  return (
    <StatusPageShell
      code="404 · Not Found"
      icon={<Compass className="w-4 h-4" />}
      title="404 — Looks like this page went off the map."
      description="The page you're looking for may have moved, been renamed, or no longer exists."
    >
      <RecoveryActions
        primaryHref="/guides"
        primaryLabel="Explore OverlaySEO"
        showHome
        showBack
        supportHref={null}
      />
    </StatusPageShell>
  );
}

export function OfflineView({ onRetry }: { onRetry?: () => void }) {
  return (
    <StatusPageShell
      code="Offline"
      icon={<WifiOff className="w-4 h-4" />}
      title="You're offline"
      description="Your internet connection seems to have dropped. Check your connection and try again. Any unsaved local edits remain in your browser."
    >
      <RecoveryActions
        onRetry={onRetry || (() => window.location.reload())}
        retryLabel="Retry connection"
        showBack={false}
        showHome
      />
    </StatusPageShell>
  );
}

export function AccessDeniedView() {
  return (
    <StatusPageShell
      code="403 · Forbidden"
      icon={<ShieldAlert className="w-4 h-4" />}
      title="Access denied"
      description="You don't have permission to view this workspace resource. Ask a workspace owner or switch to an authorized account."
    >
      <RecoveryActions primaryHref="/dashboard" primaryLabel="Return to dashboard" showHome showBack />
    </StatusPageShell>
  );
}

export function SessionExpiredView({ nextPath = '/dashboard' }: { nextPath?: string }) {
  return (
    <StatusPageShell
      code="401 · Session Expired"
      icon={<Lock className="w-4 h-4" />}
      title="Your session has expired"
      description="For your account security, your session timed out. Sign in again to continue right where you left off."
    >
      <RecoveryActions
        primaryHref={`/login?next=${encodeURIComponent(nextPath)}`}
        primaryLabel="Sign in again"
        showHome
        showBack={false}
      />
    </StatusPageShell>
  );
}

export function RateLimitView({ onRetry }: { onRetry?: () => void }) {
  return (
    <StatusPageShell
      code="429 · Rate Limited"
      icon={<Clock className="w-4 h-4" />}
      title="Too many requests"
      description="We temporarily paused requests to protect workspace stability. Wait 60 seconds and try again."
    >
      <RecoveryActions onRetry={onRetry} retryLabel="Retry now" showHome showBack />
    </StatusPageShell>
  );
}

export function ServerErrorView({
  onRetry,
  referenceId,
  code = '500 · Server Error',
}: {
  onRetry?: () => void;
  referenceId?: string;
  code?: string;
}) {
  return (
    <StatusPageShell
      code={code}
      icon={<AlertTriangle className="w-4 h-4" />}
      title="We couldn't load this page"
      description="An unexpected error interrupted this request. This is usually temporary — your saved workspace data is safe."
      referenceId={referenceId}
    >
      <RecoveryActions onRetry={onRetry} showHome showBack />
    </StatusPageShell>
  );
}

export function ServiceUnavailableView({ onRetry }: { onRetry?: () => void }) {
  return (
    <StatusPageShell
      code="503 · Temporarily Unavailable"
      icon={<AlertTriangle className="w-4 h-4" />}
      title="Service temporarily unavailable"
      description="OverlaySEO is experiencing temporary load or an upstream service interruption. Please try again shortly."
    >
      <RecoveryActions onRetry={onRetry || (() => window.location.reload())} showHome showBack={false} />
    </StatusPageShell>
  );
}

export function MaintenanceView() {
  return (
    <StatusPageShell
      code="Maintenance"
      icon={<Wrench className="w-4 h-4" />}
      title="Scheduled maintenance in progress"
      description="We're performing infrastructure updates to keep OverlaySEO fast and reliable. Please check back shortly."
    >
      <RecoveryActions onRetry={() => window.location.reload()} retryLabel="Check status" showBack={false} showHome />
    </StatusPageShell>
  );
}
