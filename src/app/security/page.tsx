import React from 'react';
import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/siteConfig';
import { LegalPageLayout } from '@/components/layout/LegalPageLayout';

export const metadata: Metadata = buildPageMetadata({
  title: 'Security Overview | OverlaySEO by affynk',
  description: 'Learn how OverlaySEO by affynk isolates server-side page fetches, sandboxes live previews, and keeps edits in your browser session.',
  path: '/security',
});

export default function SecurityPage() {
  return (
    <LegalPageLayout
      eyebrow={
        <span className="inline-flex items-center gap-1.5 text-emerald-500">
          <ShieldCheck className="w-3.5 h-3.5" /> Security &amp; Architecture
        </span>
      }
      title="Security Overview"
      breadcrumbLabel="Security"
      lastUpdated="December 15, 2026"
    >
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Isolated Fetching &amp; Sandboxed Preview</h2>
            <p>
              Target pages are fetched over HTTPS by our server-side route and rendered inside a sandboxed iframe (<code className="font-mono text-xs">allow-scripts allow-same-origin allow-forms</code>) so live inspection and Surf Mode never execute arbitrary edits against your production origin.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Client-Side Diffs &amp; Rollback</h2>
            <p>
              All DOM copy patches in the Studio happen in-memory within your browser session with a full undo stack. Nothing is permanently modified on your live website unless you export and deploy it yourself.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Vulnerability Reporting</h2>
            <p>
              If you discover a security issue, please report it responsibly to{' '}
              <a href="mailto:security@affynk.com" className="text-[var(--text-primary)] underline underline-offset-2">
                security@affynk.com
              </a>.
            </p>
          </section>
    </LegalPageLayout>
  );
}
