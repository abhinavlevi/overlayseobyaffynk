import React from 'react';
import Link from 'next/link';
import { AffynkLogo } from '@/components/AffynkLogo';

export function FooterBrand() {
  return (
    <div className="space-y-4">
      <Link href="/" className="inline-flex items-center">
        <AffynkLogo size={22} variant="light" showWordmark showSubtext />
      </Link>
      <div className="space-y-1.5 max-w-sm">
        <p className="text-sm font-medium text-[#f7f8f8]">
          Make your website easier to discover.
        </p>
        <p className="text-xs text-[#8a8f98] leading-relaxed">
          SEO, AEO and GEO intelligence for a world where people discover businesses through search engines and AI.
        </p>
      </div>
      <div className="inline-flex items-center gap-2 text-[11px] font-mono text-[#6e747e] border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />
        Traditional Search · Answer Engines · Generative AI
      </div>
    </div>
  );
}
