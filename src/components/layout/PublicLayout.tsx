import React from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export function PublicLayout({
  children,
  headerSurface = 'auto',
}: {
  children: React.ReactNode;
  headerSurface?: 'auto' | 'dark';
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased">
      <PublicHeader surface={headerSurface} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
