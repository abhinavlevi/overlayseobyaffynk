'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, HelpCircle, Link2Off } from 'lucide-react';
import type { DiscoverabilityChecklistSummary } from '@/lib/seo/discoverabilityChecklist';

export function DiscoverabilityChecklistCard({
  checklist,
  compact = false,
}: {
  checklist: DiscoverabilityChecklistSummary;
  compact?: boolean;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'needs_attention' | 'not_connected'>('all');

  if (compact) {
    return (
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Complete website discoverability checklist</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {checklist.completed} / {checklist.total} completed ({checklist.percentage}%) across 5 pillars
            </p>
          </div>
          <Link
            href="/dashboard/audit"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:underline"
          >
            View all 29 checks &amp; how to fix <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="h-1.5 rounded-full bg-[var(--bg-page)] overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${checklist.percentage}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          {checklist.categories.map((cat) => (
            <div
              key={cat.name}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3"
            >
              <div className="text-[11px] text-[var(--text-muted)] truncate">{cat.name}</div>
              <div className="text-sm font-bold tabular-nums mt-1">
                {cat.completed}/{cat.total}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Complete website discoverability checklist
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Plain-English breakdown of every SEO, AI Search, Infrastructure, Authority &amp; Conversion signal—with 1-click fixes in OverlaySEO.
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

      <div className="flex flex-wrap gap-1.5 text-xs">
        {[
          { id: 'all' as const, label: `All (${checklist.total})` },
          { id: 'passed' as const, label: `Passed (${checklist.completed})` },
          { id: 'needs_attention' as const, label: 'Needs Fix' },
          { id: 'not_connected' as const, label: 'Not Connected' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setStatusFilter(f.id)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
              statusFilter === f.id
                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {checklist.categories.map((cat) => {
          const visibleItems =
            statusFilter === 'all' ? cat.items : cat.items.filter((it) => it.status === statusFilter);
          if (visibleItems.length === 0) return null;
          return (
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
            <ul className="space-y-3">
              {visibleItems.map((item) => {
                const isOpen = expandedId === item.id;
                const needsFix = item.status !== 'passed';
                return (
                  <li
                    key={item.id}
                    className="rounded-lg border border-[var(--border-hairline)]/70 bg-[var(--bg-elevated)]/50 p-2.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        {item.status === 'passed' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        ) : item.status === 'not_connected' ? (
                          <Link2Off className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-[var(--text-primary)]">{item.label}</div>
                          <div className="text-[11px] text-[var(--text-secondary)] leading-snug">{item.detail}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                        title="What is this & how to fix?"
                      >
                        <HelpCircle className="w-3 h-3" />
                        {isOpen ? 'Hide' : 'Guide'}
                      </button>
                    </div>

                    {(isOpen || needsFix) && (
                      <div className="pl-5 space-y-1.5 pt-1 border-t border-[var(--border-hairline)]/50">
                        {isOpen && (
                          <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
                            <span className="font-semibold text-[var(--text-primary)]">What it is:</span>{' '}
                            {item.whatItIs}
                          </p>
                        )}
                        <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                          <span className="font-semibold text-[var(--text-secondary)]">How to fix:</span>{' '}
                          {item.howToFix}
                        </p>
                        {item.actionHref && item.actionLabel && (
                          <Link
                            href={item.actionHref}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-primary)] hover:underline"
                          >
                            {item.actionLabel} <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          );
        })}
      </div>
    </section>
  );
}
