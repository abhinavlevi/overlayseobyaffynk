'use client';

import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';

const SCHEMA_CHECKLIST_ITEMS = [
  'Correct schema type selected.',
  'Page title and description are accurate.',
  'Organization information is consistent.',
  'Article author and publisher are correct.',
  'Publication and modification dates are accurate.',
  'Canonical URL is correct.',
  'Image URLs are valid.',
  'Entity identifiers are consistent.',
  'JSON-LD is valid.',
  'Structured data matches visible content.',
  'No fake ratings, reviews, or unsupported claims.',
  'Rich-result eligibility has been checked where relevant.',
];

export function SchemaImplementationChecklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const completedCount = Object.values(checked).filter(Boolean).length;
  const pct = Math.round((completedCount / SCHEMA_CHECKLIST_ITEMS.length) * 100);

  const toggle = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Interactive schema implementation checklist
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Before publishing a new page, review these 12 structured data checks.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
            {completedCount} / {SCHEMA_CHECKLIST_ITEMS.length} ({pct}%)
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
        {SCHEMA_CHECKLIST_ITEMS.map((item, idx) => {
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
