'use client';

import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';

const MIGRATION_CHECKLIST_ITEMS = [
  'Production website loads successfully.',
  'Important URLs return HTTP 200.',
  'Redirect mappings work correctly.',
  'No unexpected redirect loops exist.',
  'Canonical tags use the intended production URLs.',
  'Important pages are not accidentally noindex.',
  'Robots.txt allows intended crawling.',
  'XML sitemap contains the new canonical URLs.',
  'Navigation and internal links work.',
  'Important images load.',
  'Structured data is still valid where implemented.',
  'Mobile pages work correctly.',
  'Analytics and conversion tracking work.',
  'Google Search Console properties are configured correctly.',
];

export function WebsiteMigrationChecklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const completedCount = Object.values(checked).filter(Boolean).length;
  const pct = Math.round((completedCount / MIGRATION_CHECKLIST_ITEMS.length) * 100);

  const toggle = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Launch-day SEO checklist
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Verify these 14 technical, redirect, and tracking checks before and during launch.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
            {completedCount} / {MIGRATION_CHECKLIST_ITEMS.length} ({pct}%)
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => setChecked({})}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="grid sm:grid-cols-2 gap-2.5">
        {MIGRATION_CHECKLIST_ITEMS.map((item, idx) => {
          const isDone = Boolean(checked[idx]);
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-pressed={isDone}
                className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border text-sm transition-colors cursor-pointer ${
                  isDone
                    ? 'border-emerald-500/40 bg-emerald-500/5 text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-subtle)]'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    isDone
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {isDone && <Check className="w-3 h-3" />}
                </span>
                <span className={isDone ? 'line-through opacity-80' : ''}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
