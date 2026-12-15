'use client';

import React from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Clock,
  Lock,
  SkipForward,
  ArrowRight,
} from 'lucide-react';
import type { OnboardingProgressStep, OnboardingStepState } from '@/lib/security/studioGate';

function StepStateBadge({ state }: { state: OnboardingStepState }) {
  switch (state) {
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3" /> Completed
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <Clock className="w-3 h-3" /> In progress
        </span>
      );
    case 'skipped':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-hairline)]">
          <SkipForward className="w-3 h-3" /> Skipped
        </span>
      );
    case 'blocked':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-hairline)]">
          <Lock className="w-3 h-3" /> Blocked
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-page)] text-[var(--text-muted)] border border-[var(--border-hairline)]">
          <Circle className="w-3 h-3" /> Not started
        </span>
      );
  }
}

export function OnboardingProgressTracker({
  steps,
  readinessScore,
  continueHref = '/onboarding',
}: {
  steps: OnboardingProgressStep[];
  readinessScore: number;
  continueHref?: string;
}) {
  const completedCount = steps.filter((s) => s.state === 'completed').length;

  return (
    <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Workspace Setup &amp; AI Readiness Progress
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {completedCount} of {steps.length} milestones completed · AI Readiness: {readinessScore}% (90% required for Visual Studio)
          </p>
        </div>
        <Link
          href={continueHref}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
        >
          Continue Setup <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step) => (
          <div
            key={step.key}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {step.label}
              </span>
              {step.required && (
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
                  Req
                </span>
              )}
            </div>
            <div>
              <StepStateBadge state={step.state} />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">{step.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
