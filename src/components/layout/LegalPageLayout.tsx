import React from 'react';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, LegalContainer } from '@/components/layout/Containers';

export function LegalPageLayout({
  eyebrow = 'Legal',
  title,
  lastUpdated,
  breadcrumbLabel,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  lastUpdated: string;
  breadcrumbLabel: string;
  children: React.ReactNode;
}) {
  return (
    <PublicLayout>
      <LegalContainer className="py-14 sm:py-20 space-y-10">
        <div className="space-y-4 border-b border-[var(--border-hairline)] pb-8">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: breadcrumbLabel }]} />
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {eyebrow}
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="text-xs text-[var(--text-muted)] font-mono">Last updated: {lastUpdated}</p>
        </div>

        <article className="space-y-8 text-sm text-[var(--text-secondary)] leading-relaxed">
          {children}
        </article>

        <div className="pt-8 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <span>Related legal &amp; trust documents</span>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="hover:text-[var(--text-primary)] transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)] transition-colors">Terms of Service</Link>
            <Link href="/security" className="hover:text-[var(--text-primary)] transition-colors">Security Overview</Link>
          </div>
        </div>
      </LegalContainer>
    </PublicLayout>
  );
}
