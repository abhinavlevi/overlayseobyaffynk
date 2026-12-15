'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lock,
  Sparkles,
} from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ScoreRing } from '@/components/ui/DesignSystem';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

export function StudioLockedView({ gate }: { gate: WorkspaceGateContext }) {
  const completedReqs = gate.requirements.filter((r) => r.met);
  const missingReqs = gate.requirements.filter((r) => !r.met);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col">
      <header className="h-14 border-b border-[var(--border-hairline)] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Link>
          <span className="text-[var(--border-strong)]">/</span>
          <Link href="/dashboard" aria-label="OverlaySEO Dashboard" className="inline-flex items-center">
            <AffynkLogo size={20} />
          </Link>
        </div>
        <ThemeToggle compact />
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-2xl rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10 space-y-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium text-[var(--text-secondary)]">
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span>Visual Studio Locked</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Your Visual Studio is getting ready.
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
                First, let&apos;s help OverlaySEO understand your website, business and brand. Once
                your website intelligence is ready, Visual Studio will unlock with context-aware
                optimization.
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 min-w-[130px]">
              <ScoreRing score={gate.readinessScore} size={68} stroke={6} />
              <span className="text-xs font-semibold mt-2 tabular-nums">
                {gate.readinessScore}% / 90%
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">AI Readiness</span>
            </div>
          </div>

          {/* Discovery & Domain Status */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="text-[var(--text-muted)]">Workspace Primary Domain</div>
              <div className="font-mono font-semibold text-[var(--text-primary)]">
                {gate.primaryRootDomain || 'Not connected yet'}
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[var(--text-muted)]">Website Discovery Status</div>
              <div className="font-medium capitalize text-[var(--text-primary)]">
                {gate.discoveryStatus.replace('_', ' ')}
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[var(--text-muted)]">Domain Verification</div>
              <div className="font-medium text-[var(--text-primary)]">
                {gate.domainVerified ? 'Verified' : 'Pending verification'}
              </div>
            </div>
          </div>

          {/* Requirements Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Completed ({completedReqs.length})
              </div>
              {completedReqs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No requirements completed yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {completedReqs.map((req) => (
                    <li key={req.key} className="flex items-start gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[var(--text-primary)]">{req.label}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{req.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-500">
                Remaining ({missingReqs.length})
              </div>
              <ul className="space-y-2.5">
                {missingReqs.map((req) => (
                  <li key={req.key} className="flex items-start gap-2 text-xs">
                    <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{req.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{req.detail}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium hover:border-[var(--border-strong)] transition-colors"
            >
              Return to Dashboard
            </Link>
            <Link
              href={!gate.domainVerified && gate.basicOnboardingCompleted ? '/dashboard#verify-domain' : '/onboarding'}
              className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {!gate.domainVerified && gate.basicOnboardingCompleted
                ? 'Verify Domain & Continue'
                : 'Continue Onboarding & Analysis'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
