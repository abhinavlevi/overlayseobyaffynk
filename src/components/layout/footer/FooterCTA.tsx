import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FooterVisual } from '@/components/layout/footer/FooterVisual';

export function FooterCTA() {
  return (
    <div className="border-b border-white/[0.08] py-16 sm:py-20">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.1] bg-white/[0.03] text-[11px] font-mono text-[#8a8f98]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />
            Ready to inspect your domain
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.1] text-[#f7f8f8] max-w-2xl">
            Your next growth opportunity is already on your website.
          </h2>
          <p className="text-sm sm:text-base text-[#8a8f98] leading-relaxed max-w-xl">
            Discover what&apos;s holding your website back and find new opportunities across search engines and AI-powered discovery.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dashboard/tool"
              className="group px-5 py-2.5 rounded-xl bg-[#f7f8f8] hover:bg-white text-[#08090a] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
            >
              Start analysing your website
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </Link>
            <Link
              href="/guides"
              className="px-5 py-2.5 rounded-xl border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.07] text-[#f7f8f8] text-xs sm:text-sm font-medium transition-colors"
            >
              Explore OverlaySEO
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex lg:justify-end">
          <FooterVisual />
        </div>
      </div>
    </div>
  );
}
