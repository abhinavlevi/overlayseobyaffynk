'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUp } from 'lucide-react';

export function FooterBottomBar() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6e747e]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>© {year} Affynk Inc. All rights reserved.</span>
        <span className="hidden sm:inline text-white/15">·</span>
        <span className="font-mono text-[11px] text-[#5e646e]">overlayseo.affynk.com</span>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <Link href="/privacy" className="hover:text-[#f7f8f8] transition-colors">Privacy</Link>
        <Link href="/terms" className="hover:text-[#f7f8f8] transition-colors">Terms</Link>
        <Link href="/security" className="hover:text-[#f7f8f8] transition-colors">Security</Link>
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1 text-[#8a8f98] hover:text-[#f7f8f8] transition-colors cursor-pointer"
        >
          Back to top <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
