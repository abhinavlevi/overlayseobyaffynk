'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Loader2, RefreshCw, ExternalLink } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/StateCards';
import { DomainVerificationCard } from '@/components/onboarding/DomainVerificationCard';
import { DiscoverabilityChecklistCard } from '@/components/seo/DiscoverabilityChecklistCard';
import { useToast } from '@/components/feedback/ToastProvider';
import type { DiscoverabilityChecklistSummary } from '@/lib/seo/discoverabilityChecklist';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

interface WebsitePageRow {
  url: string;
  title?: string;
  meta_description?: string;
  word_count?: number;
}

export default function DashboardWebsitePage() {
  const router = useRouter();
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [runningDiscovery, setRunningDiscovery] = useState(false);
  const [gate, setGate] = useState<WorkspaceGateContext | null>(null);
  const [website, setWebsite] = useState<Record<string, unknown> | null>(null);
  const [pages, setPages] = useState<WebsitePageRow[]>([]);
  const [checklist, setChecklist] = useState<DiscoverabilityChecklistSummary | null>(null);

  const loadData = useCallback(() => {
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
        setPages(Array.isArray(d?.pages) ? d.pages : []);
        setChecklist(d?.discoverabilityChecklist || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRunDiscovery = async () => {
    if (!website?.root_url) return;
    setRunningDiscovery(true);
    try {
      const res = await fetch('/api/onboarding/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteUrl: website.root_url }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Discovery failed.');
      }
      notify({
        tone: 'success',
        title: 'Website discovery completed',
        description: `Analyzed ${json.discovery?.pagesAnalyzed ?? 1} page(s).`,
      });
      loadData();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Discovery failed',
        description: err instanceof Error ? err.message : 'Unable to crawl website.',
      });
    } finally {
      setRunningDiscovery(false);
    }
  };

  return (
    <AppShell
      title="Website"
      subtitle="Single-domain workspace identity, ownership verification, and discovered pages"
      workspaceName={gate?.workspaceName}
      activeDomain={gate?.primaryRootDomain || undefined}
      domainVerified={gate?.domainVerified}
      studioUnlocked={gate?.studioUnlocked}
      contentWidth="wide"
      headerActions={
        website ? (
          <button
            type="button"
            onClick={handleRunDiscovery}
            disabled={runningDiscovery}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {runningDiscovery ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {runningDiscovery ? 'Discovering…' : 'Run Discovery'}
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : !website ? (
        <EmptyState
          icon={<Globe className="w-5 h-5" />}
          title="No website connected"
          description="Connect your primary root domain during onboarding to unlock site discovery and verification."
          actionLabel="Start Onboarding"
          actionHref="/onboarding"
        />
      ) : (
        <div className="space-y-6">
          <DomainVerificationCard
            rootDomain={gate?.primaryRootDomain || String(website.domain || '')}
            verificationToken={String(website.verification_token || '')}
            verified={Boolean(website.verified)}
            verificationMethod={website.verification_method as string | null}
            verifiedAt={website.verified_at as string | null}
            verificationError={website.verification_error as string | null}
            onVerified={loadData}
          />

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">Discovered Pages ({pages.length})</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Pages crawled under {gate?.primaryRootDomain} and its subdomains
                </p>
              </div>
            </div>

            {pages.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                No pages have been crawled yet. Click &ldquo;Run Discovery&rdquo; above to scan your sitemap and internal links.
              </div>
            ) : (
              <>
                <div className="md:hidden divide-y divide-[var(--border-hairline)]">
                  {pages.map((p) => (
                    <div key={p.url} className="p-4 space-y-1.5 text-xs">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[11px] break-all inline-flex items-center gap-1 hover:underline text-[var(--text-primary)]"
                      >
                        {p.url} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <div className="text-[var(--text-secondary)]">{p.title || '-'}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">{p.word_count ?? 0} words</div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-hairline)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                    <tr>
                      <th className="px-6 py-3">URL</th>
                      <th className="px-6 py-3">Title</th>
                      <th className="px-6 py-3">Words</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {pages.map((p) => (
                      <tr key={p.url} className="hover:bg-[var(--bg-page)]/50">
                        <td className="px-6 py-3 font-mono text-[11px] max-w-xs truncate">
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            {p.url} <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </td>
                        <td className="px-6 py-3 max-w-sm truncate">{p.title || '-'}</td>
                        <td className="px-6 py-3 tabular-nums font-mono">{p.word_count ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </section>

          {checklist && <DiscoverabilityChecklistCard checklist={checklist} />}
        </div>
      )}
    </AppShell>
  );
}
