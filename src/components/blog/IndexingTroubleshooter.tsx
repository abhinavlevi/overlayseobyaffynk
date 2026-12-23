'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';

const CASES = [
  {
    status: 'URL is unknown to Google',
    investigate: 'Internal links and sitemap',
    action: 'Add contextual internal links from indexed pages and verify the URL is in your canonical XML sitemap.',
  },
  {
    status: 'Crawled - currently not indexed',
    investigate: 'Content quality and duplication',
    action: 'Review whether the page adds original value, avoids thin/repetitive copy, and is not competing with a near-duplicate URL.',
  },
  {
    status: 'Discovered - currently not indexed',
    investigate: 'Crawl prioritization and site structure',
    action: 'Reduce low-value parameter/filter URLs, strengthen internal links to important pages, and check server response speed.',
  },
  {
    status: 'Excluded by noindex',
    investigate: 'Robots meta tag or HTTP header',
    action: 'Inspect HTML <meta name="robots"> and X-Robots-Tag HTTP headers, then remove noindex if the page should be indexed.',
  },
  {
    status: 'Blocked by robots.txt',
    investigate: 'Robots.txt rules',
    action: 'Check /robots.txt for Disallow rules matching the path and allow crawling for intended public routes.',
  },
  {
    status: 'Duplicate without user-selected canonical',
    investigate: 'Duplicate URLs and canonicalization',
    action: 'Add a self-referencing rel="canonical" link on the preferred URL and consolidate or redirect duplicate query variations.',
  },
  {
    status: 'Server error (5xx)',
    investigate: 'Hosting and server reliability',
    action: 'Inspect server error logs, fix failing routes or database queries, and confirm crawlers consistently receive HTTP 200.',
  },
  {
    status: 'Soft 404',
    investigate: 'Page content and HTTP status',
    action: 'Return a genuine HTTP 404/410 for missing pages instead of rendering an empty or error screen with HTTP 200.',
  },
];

export function IndexingTroubleshooter() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = CASES[selectedIdx];

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-5">
      <div className="flex items-center gap-2">
        <Search className="w-4 h-4 text-sky-500" />
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Interactive troubleshooting: Find your likely indexing problem
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {CASES.map((item, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={item.status}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-pressed={active}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-transparent'
                  : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-subtle)]'
              }`}
            >
              {item.status}
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-sky-500">
          What to investigate: {current.investigate}
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{current.action}</p>
      </div>
    </div>
  );
}
