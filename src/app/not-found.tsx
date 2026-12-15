import React from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { NotFoundView } from '@/components/errors/ErrorViews';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <NotFoundView />
    </PublicLayout>
  );
}
