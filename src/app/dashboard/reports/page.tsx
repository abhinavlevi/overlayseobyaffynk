'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileBarChart2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/StateCards';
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

  return (
    <AppShell
      title="Audit History & Reports"
      subtitle="Saved crawl runs and workspace score history"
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
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border-hairline)]">
            <h2 className="text-sm font-semibold">Saved Audit Runs ({audits.length})</h2>
          </div>
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-[var(--border-hairline)]">
            {audits.map((row) => (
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
                {audits.map((row) => (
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
      )}
    </AppShell>
  );
}
