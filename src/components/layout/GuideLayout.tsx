import React from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Breadcrumbs, GuideContainer } from '@/components/layout/Containers';

export function GuideLayout({
  breadcrumbLabel,
  children,
}: {
  breadcrumbLabel: string;
  children: React.ReactNode;
}) {
  return (
    <PublicLayout>
      <GuideContainer className="py-14 sm:py-20 space-y-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: breadcrumbLabel }]} />
        {children}
      </GuideContainer>
    </PublicLayout>
  );
}
