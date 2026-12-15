import React from 'react';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { LegalPageLayout } from '@/components/layout/LegalPageLayout';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms of Service — OverlaySEO by affynk',
  description: 'Terms of Service governing acceptable use, modeled SEO estimates, and intellectual property for OverlaySEO by affynk.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      breadcrumbLabel="Terms of Service"
      lastUpdated="December 15, 2026"
    >
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Acceptable Use</h2>
            <p>
              OverlaySEO by affynk is designed to help website owners, marketers, and engineers audit and improve publicly accessible web pages they own or are authorized to evaluate. You agree not to use the proxy or scraper endpoints for automated abuse, denial-of-service, or unauthorized access.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Estimates &amp; Projections</h2>
            <p>
              SEO, AEO, and GEO scores, along with traffic and revenue uplift calculators, are modeled estimates intended to guide content optimization. Search engine rankings and AI citation inclusion depend on external third-party algorithms and cannot be guaranteed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Intellectual Property</h2>
            <p>
              You retain full ownership of your website copy, exported reports, and generated rewrite payloads. The OverlaySEO software, interface, and branding remain the property of Affynk.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">4. Contact</h2>
            <p>
              Questions regarding these terms can be sent to{' '}
              <a href="mailto:legal@affynk.com" className="text-[var(--text-primary)] underline underline-offset-2">
                legal@affynk.com
              </a>.
            </p>
          </section>
    </LegalPageLayout>
  );
}
