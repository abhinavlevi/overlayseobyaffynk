'use client';

import React, { useState } from 'react';
import { CheckSquare, RotateCcw, Square } from 'lucide-react';

const CHECKLIST_GROUPS = [
  {
    group: 'Website architecture',
    items: [
      'Important pages have clear internal links.',
      'Important content is not unnecessarily deep in the website structure.',
      'Navigation exposes crawlable links.',
      'Duplicate URL variations are managed.',
    ],
  },
  {
    group: 'Technical health',
    items: [
      'Important pages return successful HTTP responses.',
      'Server errors are investigated.',
      'Redirect chains are reduced.',
      'Redirect loops are fixed.',
      'Broken internal links are corrected.',
    ],
  },
  {
    group: 'URL management',
    items: [
      'Filter parameters are reviewed.',
      'Tracking parameters are handled appropriately.',
      'Unnecessary generated URLs are controlled.',
      'Robots.txt rules are reviewed.',
      'Canonical signals are consistent.',
    ],
  },
  {
    group: 'Discovery and monitoring',
    items: [
      'XML sitemap contains appropriate URLs.',
      'Sitemap lastmod values are accurate.',
      'Google Search Console Crawl Stats is monitored where available.',
      'Important URLs are inspected.',
      'Indexing changes are investigated.',
    ],
  },
];

const TOTAL_ITEMS = CHECKLIST_GROUPS.reduce((sum, g) => sum + g.items.length, 0);

export function CrawlBudgetChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const completedCount = Object.values(checked).filter(Boolean).length;

  const toggle = (key: string) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="my-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            Interactive Crawl Budget Checklist for Large Websites
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Track architecture, technical health, URL management, and Search Console checks.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            {completedCount} / {TOTAL_ITEMS} checked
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

      <div className="space-y-4">
        {CHECKLIST_GROUPS.map((section) => (
          <div key={section.group} className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {section.group}
            </div>
            <ul className="grid sm:grid-cols-2 gap-2">
              {section.items.map((item) => {
                const key = `${section.group}:${item}`;
                const isChecked = Boolean(checked[key]);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => toggle(key)}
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
        ))}
      </div>
    </div>
  );
}
