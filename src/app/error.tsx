'use client';

import React from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ServerErrorView } from '@/components/errors/ErrorViews';

export default function RouteErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PublicLayout>
      <ServerErrorView onRetry={reset} referenceId={error?.digest} />
    </PublicLayout>
  );
}
