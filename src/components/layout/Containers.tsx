import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export function WideContainer({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`max-w-[1280px] mx-auto px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function PageContainer({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`max-w-[1160px] mx-auto px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function GuideContainer({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`max-w-[960px] mx-auto px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function LegalContainer({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`max-w-[800px] mx-auto px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
      {items.map((item, idx) => (
        <React.Fragment key={item.label}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-[var(--text-primary)] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-[var(--text-secondary)] font-medium">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
