'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, Code2, FileSearch, Sparkles } from 'lucide-react';

const CAPABILITIES = [
  {
    id: 'traditional-seo',
    label: 'Improve traditional SEO',
    icon: FileSearch,
    title: 'On-page clarity & search snippet structure',
    description:
      'Inspect page titles, meta descriptions, canonical tags, heading hierarchy, and internal link balance directly on any live URL.',
    checks: ['Title & Meta Length', 'Canonical & Robots Directives', 'H1–H3 Hierarchy'],
    href: '/guides#technical-seo',
    cta: 'Read Technical SEO Guide',
  },
  {
    id: 'technical-issues',
    label: 'Understand technical issues',
    icon: Code2,
    title: 'Crawlability, status codes & structured data',
    description:
      'Detect redirect chains, missing alt text, broken links, and JSON-LD schema gaps, explained in plain language with DOM selectors.',
    checks: ['HTTP Status & Redirects', 'JSON-LD Schema Validation', 'Sitemap & Crawl Coverage'],
    href: '/security',
    cta: 'Explore Architecture',
  },
  {
    id: 'ai-search',
    label: 'Prepare for AI search',
    icon: Bot,
    title: 'Answer Engine (AEO) & Generative (GEO) readiness',
    description:
      'Measure how easily Perplexity, ChatGPT Search, and Google AI Overviews can extract direct answers, entities, and brand facts.',
    checks: ['Direct Answer Extractability', 'Entity & Topic Clarity', 'AI Crawler Accessibility'],
    href: '/guides#aeo-geo',
    cta: 'Read AEO & GEO Guide',
  },
  {
    id: 'content-opps',
    label: 'Optimize live page copy',
    icon: Sparkles,
    title: 'Context-aware rewriting without breaking UI',
    description:
      'Preview tone-calibrated copy improvements inside Visual Studio that respect navigation labels, CTA length, and brand voice.',
    checks: ['Element-Role Length Guard', 'Brand Voice Alignment', 'Before / After Preview'],
    href: '/dashboard/tool',
    cta: 'Open Visual Studio',
  },
];

export function FooterProductExplorer() {
  const [selectedId, setSelectedId] = useState(CAPABILITIES[0].id);
  const active = CAPABILITIES.find((c) => c.id === selectedId) || CAPABILITIES[0];
  const ActiveIcon = active.icon;

  return (
    <div className="py-12 border-b border-white/[0.08]">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#6e747e]">
            What OverlaySEO helps you do
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2" role="tablist" aria-label="Product capabilities">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              const isSelected = cap.id === selectedId;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(cap.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-white/25 bg-[#121418] text-[#f7f8f8]'
                      : 'border-white/[0.06] bg-white/[0.02] text-[#8a8f98] hover:text-[#f7f8f8] hover:border-white/[0.14]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#34d399]' : 'text-[#6e747e]'}`} />
                    <span className="truncate">{cap.label}</span>
                  </span>
                  <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-opacity ${isSelected ? 'opacity-100 text-[#34d399]' : 'opacity-0'}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          className="lg:col-span-7 rounded-2xl border border-white/[0.09] bg-[#0d0e12] p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f7f8f8]">
                <ActiveIcon className="w-4 h-4 text-[#34d399]" />
                {active.title}
              </div>
              <p className="text-xs sm:text-sm text-[#8a8f98] leading-relaxed">
                {active.description}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
            {active.checks.map((chk) => (
              <div
                key={chk}
                className="px-3 py-2 rounded-lg border border-white/[0.07] bg-[#08090a] text-[11px] text-[#c4c8d0] flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] shrink-0" />
                <span className="truncate">{chk}</span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href={active.href}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f7f8f8] hover:text-[#34d399] transition-colors"
            >
              {active.cta} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
