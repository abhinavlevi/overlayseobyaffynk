'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { ScoreRing, StatusBadge } from '@/components/ui/DesignSystem';
import { OnboardingProgressTracker } from '@/components/onboarding/OnboardingProgressTracker';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

export default function DashboardReadinessPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [gate, setGate] = useState<WorkspaceGateContext | null>(null);

  useEffect(() => {
    fetch('/api/onboarding')
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d?.gate && !d.gate.basicOnboardingCompleted) {
          router.replace('/onboarding');
          return;
        }
        setGate(d?.gate || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <AppShell
      title="AI Search Readiness"
      subtitle="Evidence-based readiness score required to unlock Visual Studio (≥ 90%)"
      workspaceName={gate?.workspaceName}
      activeDomain={gate?.primaryRootDomain || undefined}
      domainVerified={gate?.domainVerified}
      studioUnlocked={gate?.studioUnlocked}
    >
      {loading || !gate ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <StatusBadge
                severity={gate.readinessScore >= 90 ? 'pass' : 'warn'}
                label={gate.readiness?.state || 'Learning'}
              />
              <h1 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                AI Readiness: {gate.readinessScore}%
              </h1>
              <p className="text-xs text-[var(--text-secondary)] max-w-xl">
                {gate.studioUnlocked
                  ? 'All requirements are met. Visual Studio is unlocked for your workspace.'
                  : gate.blockReasonMessage || 'Complete remaining onboarding and verification steps to unlock Visual Studio.'}
              </p>
            </div>
            <ScoreRing score={gate.readinessScore} size={80} stroke={7} />
          </section>

          {gate.onboardingSteps.length > 0 && (
            <OnboardingProgressTracker
              steps={gate.onboardingSteps}
              readinessScore={gate.readinessScore}
              continueHref="/onboarding"
            />
          )}

          {gate.readiness?.dimensions && (
            <section className="grid sm:grid-cols-2 gap-3">
              {gate.readiness.dimensions.map((d) => (
                <div
                  key={d.key}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{d.label}</div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">{d.detail}</div>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                    {d.earned}/{d.weight}%
                  </span>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
