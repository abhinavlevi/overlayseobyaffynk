import React from 'react';
import type { Metadata } from 'next';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { OfflineView } from '@/components/errors/ErrorViews';
import { buildPageMetadata } from '@/lib/seo/siteConfig';

export const metadata: Metadata = buildPageMetadata({
  title: 'Offline — OverlaySEO by affynk',
  description: 'Connection lost. Check your internet connection and retry.',
  path: '/offline',
  noIndex: true,
});

export default function OfflinePage() {
  return (
    <PublicLayout>
      <OfflineView />
    </PublicLayout>
  );
}
