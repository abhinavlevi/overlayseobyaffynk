'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Menu, X } from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

const PUBLIC_NAV = [
  { label: 'Product', href: '/#product' },
  { label: 'Studio', href: '/dashboard/tool' },
  { label: 'Guides', href: '/guides' },
  { label: 'Blog', href: '/blog' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Security', href: '/security' },
];

export function PublicHeader({ surface = 'auto' }: { surface?: 'auto' | 'dark' }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    createSupabaseBrowserClient()
      .auth.getUser()
      .then(({ data }) => setIsAuthenticated(Boolean(data.user)))
      .catch(() => {});
  }, []);

  const isDark = surface === 'dark';

  return (
    <header
      className={`sticky top-0 z-40 h-16 border-b backdrop-blur-md transition-colors ${
        isDark
          ? 'bg-[#08090a]/90 border-white/[0.08] text-[#f7f8f8]'
          : 'bg-[var(--bg-page)]/90 border-[var(--border-hairline)] text-[var(--text-primary)]'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="inline-flex items-center shrink-0">
            <AffynkLogo size={22} variant={isDark ? 'light' : 'auto'} showWordmark showSubtext />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            {PUBLIC_NAV.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== '/' && !item.href.includes('#') && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-[13px] transition-colors whitespace-nowrap ${
                    active
                      ? isDark
                        ? 'text-[#f7f8f8] font-medium'
                        : 'text-[var(--text-primary)] font-medium'
                      : isDark
                      ? 'text-[#8a8f98] hover:text-[#f7f8f8]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle compact surface={isDark ? 'dark' : undefined} />
          {isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className={`hidden sm:inline-flex text-[13px] transition-colors whitespace-nowrap ${
                  isDark ? 'text-[#8a8f98] hover:text-[#f7f8f8]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/account"
                className={`hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-90 whitespace-nowrap ${
                  isDark ? 'bg-[#f7f8f8] text-[#08090a]' : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                }`}
              >
                Account
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`hidden sm:inline-flex text-[13px] transition-colors whitespace-nowrap ${
                  isDark ? 'text-[#8a8f98] hover:text-[#f7f8f8]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className={`hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-90 whitespace-nowrap ${
                  isDark ? 'bg-[#f7f8f8] text-[#08090a]' : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                }`}
              >
                Get started
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
              isDark
                ? 'border-white/[0.1] bg-[#121316] text-[#f7f8f8]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className={`md:hidden border-b px-5 py-4 space-y-4 shadow-xl ${
            isDark
              ? 'bg-[#0b0c0e] border-white/[0.1] text-[#f7f8f8]'
              : 'bg-[var(--bg-page)] border-[var(--border-hairline)] text-[var(--text-primary)]'
          }`}
        >
          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] overflow-hidden">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[var(--border-hairline)] text-center text-xs font-medium"
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/tool"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-center text-xs font-semibold"
                >
                  Open Studio
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-[var(--border-hairline)] text-center text-xs font-medium"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-center text-xs font-semibold"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
