'use client';

import React, { useState } from 'react';
import { Globe, ShieldAlert, ShieldCheck } from 'lucide-react';

export function PageHeader({
  title,
  description,
  domain,
  domainVerified,
  actions,
}: {
  title: string;
  description?: string;
  domain?: string;
  domainVerified?: boolean;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
      <div className="space-y-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          {domain && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
              <Globe className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[180px]">{domain}</span>
              {typeof domainVerified === 'boolean' &&
                (domainVerified ? (
                  <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" aria-label="Verified" />
                ) : (
                  <ShieldAlert className="w-3 h-3 text-amber-500 shrink-0" aria-label="Pending verification" />
                ))}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export interface AuditTrendPoint {
  id: string;
  label: string;
  trad: number;
  aeo: number;
  geo: number;
  overall: number;
}

export function AuditTrendChart({
  points,
  title = 'Website Health Trend',
  subtitle = 'Traditional SEO, AEO, and GEO scores across your saved audit runs',
}: {
  points: AuditTrendPoint[];
  title?: string;
  subtitle?: string;
}) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, points.length - 1));
  const ordered = [...points].slice(0, 12).reverse();
  const selected = ordered[Math.min(activeIdx, Math.max(0, ordered.length - 1))];

  return (
    <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Trad SEO
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-500" /> AEO
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-violet-500" /> GEO
          </span>
        </div>
      </div>

      {ordered.length === 0 ? (
        <div className="py-8 text-center text-xs text-[var(--text-muted)]">
          Run at least one audit to populate your historical score chart.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Interactive Bar Comparison per Run */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 items-end pt-2">
            {ordered.map((pt, idx) => {
              const isSelected = idx === Math.min(activeIdx, ordered.length - 1);
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Inspect audit run ${pt.label}: Overall ${pt.overall}/100`}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--border-strong)] bg-[var(--bg-page)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-end gap-1.5 h-20 pb-1">
                    <div className="flex-1 bg-[var(--bg-elevated)] rounded-t h-full flex items-end">
                      <div
                        className="w-full rounded-t bg-emerald-500 transition-all"
                        style={{ height: `${Math.max(8, pt.trad)}%` }}
                      />
                    </div>
                    <div className="flex-1 bg-[var(--bg-elevated)] rounded-t h-full flex items-end">
                      <div
                        className="w-full rounded-t bg-sky-500 transition-all"
                        style={{ height: `${Math.max(8, pt.aeo)}%` }}
                      />
                    </div>
                    <div className="flex-1 bg-[var(--bg-elevated)] rounded-t h-full flex items-end">
                      <div
                        className="w-full rounded-t bg-violet-500 transition-all"
                        style={{ height: `${Math.max(8, pt.geo)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] truncate mt-1">
                    {pt.label}
                  </div>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">{selected.label}</span>
              <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
                <span>Trad: <strong>{selected.trad}</strong></span>
                <span>AEO: <strong>{selected.aeo}</strong></span>
                <span>GEO: <strong>{selected.geo}</strong></span>
                <span className="text-emerald-500 font-semibold">Overall: {selected.overall}/100</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
