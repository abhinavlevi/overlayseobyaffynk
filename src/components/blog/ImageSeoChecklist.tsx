'use client';

import React, { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';

const GROUPS = [
  {
    group: 'Image content',
    items: [
      'Images are relevant to the page.',
      'Filenames are descriptive.',
      'Meaningful images have useful alt text.',
      'Decorative images use appropriate empty alt text.',
      'Captions are provided where they add context.',
    ],
  },
  {
    group: 'Technical optimization',
    items: [
      'Images use appropriate formats.',
      'Images are compressed.',
      'Dimensions match their display requirements.',
      'Responsive image delivery is implemented.',
      'Important above-the-fold images are not lazy-loaded unnecessarily.',
      'Below-the-fold images use lazy loading where appropriate.',
      'Image URLs return successful responses.',
    ],
  },
  {
    group: 'SEO and accessibility',
    items: [
      'Images can be discovered by crawlers.',
      'Image content matches surrounding page content.',
      'Alt text is not stuffed with keywords.',
      'Important image pages are accessible.',
      'The page remains usable when images fail to load.',
    ],
  },
];

const ALL_ITEMS = GROUPS.flatMap((g) => g.items);

export function ImageSeoChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const completedCount = ALL_ITEMS.filter((item) => checked[item]).length;
  const pct = Math.round((completedCount / ALL_ITEMS.length) * 100);

  const toggle = (item: string) => {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Image SEO audit checklist
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Verify these 17 content, technical, and accessibility checks before publishing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
            {completedCount} / {ALL_ITEMS.length} ({pct}%)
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

      <div className="space-y-4">
        {GROUPS.map((g) => (
          <div key={g.group} className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {g.group}
            </div>
            <ul className="grid sm:grid-cols-2 gap-2">
              {g.items.map((item) => {
                const isDone = Boolean(checked[item]);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggle(item)}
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
        ))}
      </div>
    </div>
  );
}
