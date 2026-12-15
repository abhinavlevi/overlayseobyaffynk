'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, AlertCircle, CheckCircle2, Link2Off, Loader2, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/StateCards';
import { ScoreRing } from '@/components/ui/DesignSystem';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { readNdjsonStream } from '@/lib/streaming/readNdjsonStream';
import type { DiscoverabilityChecklistSummary } from '@/lib/seo/discoverabilityChecklist';
import { useToast } from '@/components/feedback/ToastProvider';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

export default function DashboardAuditPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [auditProgress, setAuditProgress] = useState('');
  const [gate, setGate] = useState<WorkspaceGateContext | null>(null);
  const [website, setWebsite] = useState<{ root_url: string; domain: string } | null>(null);
  const [latestAudit, setLatestAudit] = useState<{
    scores?: { overall?: number; trad?: number; aeo?: number; geo?: number };
    pages_discovered?: number;
    pages_analyzed?: number;
    completed_at?: string;
  } | null>(null);
  const [checklist, setChecklist] = useState<DiscoverabilityChecklistSummary | null>(null);

  const loadAudit = useCallback(() => {
    setLoading(true);
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d?.gate && !d.gate.basicOnboardingCompleted) {
          router.replace('/onboarding');
          return;
        }
        setGate(d?.gate || null);
        setWebsite(d?.website || null);
        setLatestAudit(d?.latestAudit || null);
        setChecklist(d?.discoverabilityChecklist || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    loadAudit();
  }, [loadAudit]);

  const handleRunAudit = async () => {
    if (!website?.root_url) return;
    setRunning(true);
    setAuditProgress(`Starting live audit for ${website.domain}…`);
    try {
      const res = await fetch('/api/onboarding/discover?stream=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify({ websiteUrl: website.root_url }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const json = await readNdjsonStream<any>(res, (msg) => setAuditProgress(msg));
      if (!json.ok) throw new Error(json.error || 'Audit failed.');
      notify({ tone: 'success', title: 'Audit completed', description: 'Updated scores saved to Supabase.' });
      loadAudit();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Audit failed',
        description: err instanceof Error ? err.message : 'Unable to run audit.',
      });
    } finally {
      setRunning(false);
      setAuditProgress('');
    }
  };

  return (
    <AppShell
      title="Website Audit"
      subtitle="Live Traditional SEO, AEO, and GEO scoring from your workspace crawl"
      workspaceName={gate?.workspaceName}
      activeDomain={gate?.primaryRootDomain || undefined}
      domainVerified={gate?.domainVerified}
      studioUnlocked={gate?.studioUnlocked}
      headerActions={
        website ? (
          <button
            type="button"
            onClick={handleRunAudit}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            {running ? 'Auditing…' : 'Run Audit'}
          </button>
        ) : undefined
      }
    >
      {running && auditProgress && (
        <div className="mb-4">
          <LiveStatusPill message={auditProgress} />
        </div>
      )}
      {loading ? (
        <DashboardSkeleton />
      ) : !website ? (
        <EmptyState
          icon={<Activity className="w-5 h-5" />}
          title="Connect a website to audit"
          description="Complete basic onboarding to connect your primary root domain first."
          actionLabel="Start Onboarding"
          actionHref="/onboarding"
        />
      ) : !latestAudit ? (
        <EmptyState
          icon={<Activity className="w-5 h-5" />}
          title="No audit runs yet"
          description={`Run your first live crawl on ${website.domain} to generate real Traditional SEO, AEO, and GEO scores.`}
          actionLabel="Run Website Discovery"
          actionHref="/onboarding"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Traditional SEO', score: latestAudit.scores?.trad ?? 0, desc: 'Meta tags, headings, canonical & sitemap health' },
              { label: 'AEO Readiness', score: latestAudit.scores?.aeo ?? 0, desc: 'Structured answers & schema extractability' },
              { label: 'GEO Readiness', score: latestAudit.scores?.geo ?? 0, desc: 'Entity clarity & topic depth for AI engines' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">{item.label}</div>
                  <div className="text-2xl font-bold tabular-nums">{item.score}/100</div>
                  <p className="text-[11px] text-[var(--text-muted)]">{item.desc}</p>
                </div>
                <ScoreRing score={item.score} size={56} stroke={5} />
              </div>
            ))}
          </div>

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Latest crawl summary:</span>{' '}
              {latestAudit.pages_discovered ?? 0} discovered · {latestAudit.pages_analyzed ?? 0} analyzed
            </div>
            {latestAudit.completed_at && (
              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                Completed {new Date(latestAudit.completed_at).toLocaleString()}
              </div>
            )}
          </section>

          {checklist && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Complete website discoverability checklist
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Evaluated from your real crawl, schema, metadata, and workspace brand signals.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-semibold tabular-nums">
                    {checklist.completed} / {checklist.total} completed
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[var(--bg-page)] border border-[var(--border-hairline)]">
                    {checklist.percentage}%
                  </span>
                </div>
              </div>

              <div className="h-2 rounded-full bg-[var(--bg-page)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${checklist.percentage}%` }}
                />
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {checklist.categories.map((cat) => (
                  <div
                    key={cat.name}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                      <span className="text-xs font-semibold">{cat.name}</span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {cat.completed}/{cat.total}
                      </span>
                    </div>
                    <ul className="space-y-2.5">
                      {cat.items.map((item) => (
                        <li key={item.id} className="flex items-start gap-2 text-xs">
                          {item.status === 'passed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          ) : item.status === 'not_connected' ? (
                            <Link2Off className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-[var(--text-primary)]">{item.label}</div>
                            <div className="text-[11px] text-[var(--text-muted)] leading-snug">{item.detail}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
