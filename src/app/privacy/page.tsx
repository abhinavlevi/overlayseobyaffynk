import React from 'react';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { LegalPageLayout } from '@/components/layout/LegalPageLayout';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | OverlaySEO by affynk',
  description: 'How OverlaySEO by affynk handles inspected URLs, local browser storage, and user privacy.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      breadcrumbLabel="Privacy Policy"
      lastUpdated="December 15, 2026"
    >
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Information We Process</h2>
            <p>
              When you use OverlaySEO by affynk, we process only the public URLs you explicitly submit for inspection in the Studio, along with any email address you voluntarily provide when requesting a product walkthrough.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Local Browser Storage</h2>
            <p>
              Your theme preference (<code className="font-mono text-xs">affynk-theme</code>) and active studio edits, undo history, and exported Markdown/JSON reports are stored locally in your browser session and are not sold or shared with third-party data brokers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">3. No AI Model Training</h2>
            <p>
              Content inspected or rewritten within OverlaySEO is never used to train external foundation models.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">4. Contact</h2>
            <p>
              For privacy inquiries or data deletion requests, contact us at{' '}
              <a href="mailto:privacy@affynk.com" className="text-[var(--text-primary)] underline underline-offset-2">
                privacy@affynk.com
              </a>.
            </p>
          </section>
    </LegalPageLayout>
  );
}
