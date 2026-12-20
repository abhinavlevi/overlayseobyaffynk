'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';

const NAV_GROUPS = [
  {
    id: 'product',
    heading: 'Product',
    links: [
      { label: 'Overview', href: '/#product', desc: 'Visual SEO, AEO & GEO' },
      { label: 'Foundation', href: '/#foundation', desc: 'Crawl & entity engine' },
      { label: 'Surf & Audit', href: '/#studio', desc: 'Live DOM inspection' },
      { label: 'Pricing', href: '/#pricing', desc: 'Plans & limits' },
    ],
  },
  {
    id: 'platform',
    heading: 'Platform',
    links: [
      { label: 'Dashboard', href: '/dashboard', desc: 'Workspace overview' },
      { label: 'Visual Studio', href: '/dashboard/tool', desc: 'Live page optimizer' },
      { label: 'Onboarding', href: '/onboarding', desc: 'AI readiness setup' },
      { label: 'Settings & MCP', href: '/dashboard/settings', desc: 'AI providers & tokens' },
    ],
  },
  {
    id: 'resources',
    heading: 'Resources',
    links: [
      { label: 'Blog', href: '/blog', desc: 'SEO, AEO & GEO guides' },
      { label: 'SEO & AI Guides', href: '/guides', desc: 'Technical, AEO & GEO' },
      { label: 'Security Overview', href: '/security', desc: 'RLS & SSRF guards' },
      { label: 'LLMs.txt', href: '/llms.txt', desc: 'AI crawler index' },
    ],
  },
  {
    id: 'legal',
    heading: 'Legal & Account',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Sign in', href: '/login' },
      { label: 'Create account', href: '/signup' },
    ],
  },
];

export function FooterNavigation() {
  const [openGroup, setOpenGroup] = useState<string | null>('product');

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
      {NAV_GROUPS.map((group) => {
        const isOpen = openGroup === group.id;
        return (
          <div key={group.id} className="border-b border-white/[0.06] md:border-b-0 pb-3 md:pb-0">
            {/* Mobile accordion trigger */}
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenGroup(isOpen ? null : group.id)}
              className="md:hidden w-full flex items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider text-[#f7f8f8] cursor-pointer"
            >
              <span>{group.heading}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#6e747e] transition-transform duration-200 motion-reduce:transition-none ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Desktop heading */}
            <div className="hidden md:block text-xs font-semibold uppercase tracking-wider text-[#f7f8f8] mb-4">
              {group.heading}
            </div>

            <ul className={`${isOpen ? 'block' : 'hidden'} md:block space-y-2.5 pt-1 md:pt-0`}>
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex flex-col text-left"
                  >
                    <span className="text-xs font-medium text-[#a1a7b3] group-hover:text-[#f7f8f8] inline-flex items-center gap-1 transition-colors">
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-0.5 translate-x-0 group-hover:opacity-70 transition-all motion-reduce:transition-none" />
                    </span>
                    {'desc' in link && link.desc && (
                      <span className="text-[11px] text-[#5e646e] group-hover:text-[#8a8f98] transition-colors">
                        {link.desc}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
