'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, ChevronDown, ChevronUp, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/StateCards';
import { ScoreRing } from '@/components/ui/DesignSystem';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { DiscoverabilityChecklistCard } from '@/components/seo/DiscoverabilityChecklistCard';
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
    summary?: { hasSitemap?: boolean; discoveredUrls?: string[] };
    pages_discovered?: number;
    pages_analyzed?: number;
    completed_at?: string;
  } | null>(null);
  const [pages, setPages] = useState<Array<{
    url: string;
    title?: string;
    meta_description?: string;
    word_count?: number;
    h1_count?: number;
    schema_types?: string[];
  }>>([]);
  const [showDiscovered, setShowDiscovered] = useState(false);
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
        setPages(Array.isArray(d?.pages) ? d.pages : []);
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

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Latest crawl summary:</span>{' '}
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {latestAudit.pages_discovered ?? 0} discovered
                </span>{' '}
                ·{' '}
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {latestAudit.pages_analyzed ?? 0} analyzed
                </span>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  <strong>Discovered</strong> = unique internal links + <span className="font-mono">sitemap.xml</span> URLs found on your site.{' '}
                  <strong>Analyzed</strong> = top pages deep-crawled for HTML, metadata, headings, word depth &amp; schema to compute your scores.
                </p>
              </div>
              {latestAudit.completed_at && (
                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  Completed {new Date(latestAudit.completed_at).toLocaleString()}
                </div>
              )}
            </div>

            {pages.length > 0 && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold">
                  <span>Analyzed Pages ({pages.length})</span>
                  {Array.isArray(latestAudit.summary?.discoveredUrls) && latestAudit.summary.discoveredUrls.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowDiscovered((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showDiscovered ? 'Hide' : 'View'} {latestAudit.summary.discoveredUrls.length} discovered URLs
                      {showDiscovered ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
                <div className="md:hidden divide-y divide-[var(--border-hairline)]">
                  {pages.map((p) => (
                    <div key={p.url} className="p-4 space-y-1.5 text-xs">
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] break-all inline-flex items-center gap-1 hover:underline">
                        {p.url} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <div className="text-[var(--text-secondary)]">{p.title || '-'}</div>
                      <div className="flex flex-wrap gap-3 text-[11px] font-mono text-[var(--text-muted)]">
                        <span>{p.word_count ?? 0} words</span>
                        <span>{p.h1_count ?? 0} H1</span>
                        <span>{Array.isArray(p.schema_types) && p.schema_types.length > 0 ? p.schema_types.join(', ') : 'No schema'}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-2 font-medium">Page URL</th>
                        <th className="px-4 py-2 font-medium">Title</th>
                        <th className="px-4 py-2 font-medium">Words</th>
                        <th className="px-4 py-2 font-medium">H1</th>
                        <th className="px-4 py-2 font-medium">Schema</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {pages.map((p) => (
                        <tr key={p.url}>
                          <td className="px-4 py-2.5 font-mono text-[11px] max-w-[220px] truncate">
                            <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                              {p.url} <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </td>
                          <td className="px-4 py-2.5 max-w-[220px] truncate">{p.title || '-'}</td>
                          <td className="px-4 py-2.5 font-mono tabular-nums">{p.word_count ?? 0}</td>
                          <td className="px-4 py-2.5 font-mono tabular-nums">{p.h1_count ?? 0}</td>
                          <td className="px-4 py-2.5 text-[11px] text-[var(--text-muted)]">
                            {Array.isArray(p.schema_types) && p.schema_types.length > 0 ? p.schema_types.join(', ') : 'None'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showDiscovered && Array.isArray(latestAudit.summary?.discoveredUrls) && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-2">
                <div className="text-xs font-semibold">
                  Discovered URLs ({latestAudit.summary.discoveredUrls.length})
                </div>
                <div className="max-h-48 overflow-y-auto grid sm:grid-cols-2 gap-1.5 text-[11px] font-mono text-[var(--text-secondary)]">
                  {latestAudit.summary.discoveredUrls.map((u) => (
                    <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="truncate hover:underline">
                      {u}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>

          {checklist && <DiscoverabilityChecklistCard checklist={checklist} />}
        </div>
      )}
    </AppShell>
  );
}
