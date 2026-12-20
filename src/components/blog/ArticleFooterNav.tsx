import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

interface ArticleLink {
  href: string;
  title: string;
  label: string;
}

interface ArticleFooterNavProps {
  prev?: ArticleLink;
  next?: ArticleLink;
}

export function ArticleFooterNav({ prev, next }: ArticleFooterNavProps) {
  return (
    <nav
      aria-label="Article navigation"
      className="pt-8 border-t border-[var(--border-hairline)] space-y-6"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        {prev ? (
          <Link
            href={prev.href}
            className="group p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-subtle)] transition-colors space-y-1.5"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              {prev.label}
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-emerald-500 transition-colors">
              {prev.title}
            </div>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={next.href}
            className="group p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-subtle)] transition-colors space-y-1.5 sm:text-right"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] sm:ml-auto">
              {next.label}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-emerald-500 transition-colors">
              {next.title}
            </div>
          </Link>
        ) : (
          <div />
        )}
      </div>

      <div className="p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <BookOpen className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Explore more technical SEO, AEO, and GEO playbooks in our resource hub.</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/guides"
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            SEO &amp; AI Guides
          </Link>
          <Link
            href="/blog"
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            All Blog Articles
          </Link>
        </div>
      </div>
    </nav>
  );
}
