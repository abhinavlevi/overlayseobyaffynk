'use client';

import React, { useState } from 'react';
import { CheckSquare, RotateCcw, Square } from 'lucide-react';

const CHECKLIST_ITEMS = [
  'Crawl the website and collect internally discovered URLs.',
  'Export URLs from the XML sitemap.',
  'Compare both URL lists.',
  'Identify potential orphan pages.',
  'Check HTTP status codes.',
  'Review Search Console indexing information.',
  'Check analytics for useful traffic.',
  'Identify pages worth keeping.',
  'Add relevant internal links.',
  'Update category and navigation pages where appropriate.',
  'Consolidate duplicate or outdated content.',
  'Schedule another crawl to verify the changes.',
];

export function OrphanPageAuditChecklist() {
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
            Interactive Orphan Page SEO Audit Checklist
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Compare internal crawl data against your sitemap, reconnect valuable pages, and verify in a follow-up crawl.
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
