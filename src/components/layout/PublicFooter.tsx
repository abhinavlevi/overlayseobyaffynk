import React from 'react';
import { FooterCTA } from '@/components/layout/footer/FooterCTA';
import { FooterProductExplorer } from '@/components/layout/footer/FooterProductExplorer';
import { FooterBrand } from '@/components/layout/footer/FooterBrand';
import { FooterNewsletter } from '@/components/layout/footer/FooterNewsletter';
import { FooterNavigation } from '@/components/layout/footer/FooterNavigation';
import { FooterBottomBar } from '@/components/layout/footer/FooterBottomBar';

export function PublicFooter({ showClosingCta = true }: { showClosingCta?: boolean }) {
  return (
    <footer className="relative bg-[#08090a] text-[#f7f8f8] border-t border-white/[0.08] overflow-hidden">
      {/* Subtle top hairline highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/35 to-transparent"
      />

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {showClosingCta && <FooterCTA />}

        <FooterProductExplorer />

        <div className="py-12 grid lg:grid-cols-12 gap-10 items-start border-b border-white/[0.08]">
          <div className="lg:col-span-5">
            <FooterBrand />
          </div>
          <div className="lg:col-span-7">
            <FooterNewsletter />
          </div>
        </div>

        <div className="py-12">
          <FooterNavigation />
        </div>

        <div className="pb-10">
          <FooterBottomBar />
        </div>
      </div>
    </footer>
  );
}
