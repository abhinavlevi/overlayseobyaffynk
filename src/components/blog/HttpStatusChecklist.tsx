'use client';

import React, { useState } from 'react';
import { CheckSquare, RotateCcw, Square } from 'lucide-react';

const CHECKLIST_ITEMS = [
  'Important pages return HTTP 200.',
  'Permanent URL changes use appropriate 301 redirects.',
  'Temporary changes use appropriate temporary redirects.',
  'Redirect chains are minimized.',
  'Redirect loops are removed.',
  'Deleted pages return suitable 404 or 410 responses.',
  'Unrelated homepage redirects are avoided.',
  'Important pages do not return 5xx errors.',
  'Soft 404 issues are investigated.',
  'Internal links point directly to final destinations.',
  'XML sitemaps contain appropriate URLs.',
  'Important errors are monitored after deployment.',
];

export function HttpStatusChecklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const completedCount = Object.values(checked).filter(Boolean).length;

  const toggle = (index: number) => {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            Interactive HTTP Status Code SEO Checklist
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Verify 200, 301/302, 404/410, and 5xx server response hygiene during your technical SEO audit.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {completedCount} / {CHECKLIST_ITEMS.length} checked
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => setChecked({})}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <ul className="grid sm:grid-cols-2 gap-2.5">
        {CHECKLIST_ITEMS.map((item, idx) => {
          const isChecked = Boolean(checked[idx]);
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => toggle(idx)}
                className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border transition-colors ${
                  isChecked
                    ? 'border-emerald-500/35 bg-emerald-500/5 text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                )}
                <span className={`text-xs sm:text-sm leading-snug ${isChecked ? 'line-through opacity-75' : ''}`}>
                  {item}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
