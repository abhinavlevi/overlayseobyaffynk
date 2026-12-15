'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, FileBarChart2, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/StateCards';
import { AuditTrendChart, PageHeader } from '@/components/dashboard/DashboardPrimitives';
import type { WorkspaceGateContext } from '@/lib/security/studioGate';

interface AuditRow {
  id: string;
  mode: string;
  status: string;
  pages_discovered: number;
  pages_analyzed: number;
  scores?: { overall?: number; trad?: number; aeo?: number; geo?: number };
  started_at: string;
  completed_at?: string | null;
  websites?: { domain?: string } | Array<{ domain?: string }>;
}

export default function DashboardReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [gate, setGate] = useState<WorkspaceGateContext | null>(null);
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [modeFilter, setModeFilter] = useState<'all' | 'quick' | 'full'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/onboarding').then((r) => r.json()),
      fetch('/api/audits').then((r) => r.json()),
    ])
      .then(([onb, aud]) => {
        if (onb?.authenticated && onb?.gate && !onb.gate.basicOnboardingCompleted) {
          router.replace('/onboarding');
          return;
        }
        setGate(onb?.gate || null);
        setAudits(Array.isArray(aud?.audits) ? aud.audits : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  const filteredAudits = useMemo(() => {
    return audits.filter((row) => {
      if (modeFilter !== 'all' && row.mode !== modeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const dateStr = new Date(row.started_at).toLocaleString().toLowerCase();
        if (!dateStr.includes(q) && !row.status.toLowerCase().includes(q) && !row.mode.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [audits, modeFilter, searchQuery]);

  const trendPoints = useMemo(() => {
    return audits.map((a) => ({
      id: a.id,
      label: new Date(a.started_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      trad: Number(a.scores?.trad || 0),
      aeo: Number(a.scores?.aeo || 0),
      geo: Number(a.scores?.geo || 0),
      overall: Number(a.scores?.overall || 0),
    }));
  }, [audits]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), domain: gate?.primaryRootDomain, audits: filteredAudits }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `overlayseo-reports-${gate?.primaryRootDomain || 'workspace'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Audit History & Reports"
      subtitle="Saved crawl runs, historical score trends, and workspace exports"
      workspaceName={gate?.workspaceName}
      activeDomain={gate?.primaryRootDomain || undefined}
      domainVerified={gate?.domainVerified}
      studioUnlocked={gate?.studioUnlocked}
      contentWidth="wide"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : audits.length === 0 ? (
        <EmptyState
          icon={<FileBarChart2 className="w-5 h-5" />}
          title="No audit reports yet"
          description="Run website discovery or an audit to record your first report in Supabase."
          actionLabel="Go to Website Audit"
          actionHref="/dashboard/audit"
        />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Audit History & Reports"
            description="Compare historical Traditional SEO, AEO, and GEO scores across saved workspace crawl runs."
            domain={gate?.primaryRootDomain || undefined}
            domainVerified={gate?.domainVerified}
            actions={
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
            }
          />

          <AuditTrendChart points={trendPoints} />

          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Saved Audit Runs ({filteredAudits.length})</h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter date or status…"
                    className="bg-transparent outline-none w-36 text-xs"
                  />
                </div>
                <div className="flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5 text-xs">
                  {(['all', 'quick', 'full'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModeFilter(m)}
                      className={`px-2.5 py-1 rounded-lg capitalize cursor-pointer ${
                        modeFilter === m ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-medium' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--border-hairline)]">
              {filteredAudits.map((row) => (
                <div key={row.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {new Date(row.started_at).toLocaleString()}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-[var(--border-hairline)] capitalize">
                      {row.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="capitalize font-medium">{row.mode} crawl · {row.pages_analyzed}/{row.pages_discovered} pages</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {row.scores?.trad ?? '-'} / {row.scores?.aeo ?? '-'} / {row.scores?.geo ?? '-'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-hairline)] text-[var(--text-muted)] font-mono uppercase text-[10px]">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Mode</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Pages</th>
                    <th className="px-6 py-3">Trad / AEO / GEO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {filteredAudits.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--bg-page)]/50">
                      <td className="px-6 py-3 font-mono text-[11px]">
                        {new Date(row.started_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 capitalize">{row.mode}</td>
                      <td className="px-6 py-3 capitalize">{row.status}</td>
                      <td className="px-6 py-3 font-mono tabular-nums">
                        {row.pages_analyzed}/{row.pages_discovered}
                      </td>
                      <td className="px-6 py-3 font-mono tabular-nums">
                        {row.scores?.trad ?? '-'} / {row.scores?.aeo ?? '-'} / {row.scores?.geo ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
