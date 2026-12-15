'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

interface AuthLayoutProps {
  brandHeadline?: string;
  brandDescription?: string;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
}

export function AuthBrandPanel({
  headline = 'Your website deserves to be discovered.',
  description = 'Understand your website, improve your search visibility and grow across traditional and AI-powered search.',
}: {
  headline?: string;
  description?: string;
}) {
  return (
    <aside className="hidden lg:flex lg:col-span-6 xl:col-span-6 relative flex-col justify-between bg-[#08090a] text-[#f7f8f8] p-10 xl:p-14 border-r border-white/[0.08] overflow-hidden select-none">
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top Brand Lockup */}
      <div className="relative z-10 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <AffynkLogo size={24} variant="light" showWordmark showSubtext />
        </Link>
        <span className="text-[11px] font-mono text-[#6e747e] border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 rounded-full">
          SEO · AEO · GEO
        </span>
      </div>

      {/* Center: Geometric Intelligence Composition + Headline */}
      <div className="relative z-10 my-auto py-10 space-y-8 max-w-lg">
        {/* Abstract Multi-Layer Website Intelligence Visual */}
        <div
          aria-hidden="true"
          className="relative w-full max-w-[340px] h-[180px] rounded-2xl border border-white/[0.1] bg-[#0d0e11] p-5 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white/20" />
              <span className="w-2 h-2 rounded-full bg-white/20" />
              <span className="w-2 h-2 rounded-full bg-white/20" />
            </div>
            <span className="text-[10px] font-mono text-[#6e747e]">overlay.engine</span>
          </div>

          <div className="space-y-2.5">
            <div className="h-2.5 w-3/4 rounded-full bg-white/[0.12]" />
            <div className="h-2 w-1/2 rounded-full bg-white/[0.07]" />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#34d399]" />
              <span className="text-[11px] font-mono text-[#a1a7b3]">Structure · Clarity · Discovery</span>
            </div>
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="3" width="19" height="19" rx="5" stroke="#F7F8F8" strokeOpacity="0.45" strokeWidth="2" />
              <rect x="10" y="10" width="19" height="19" rx="5" stroke="#F7F8F8" strokeWidth="2" />
              <circle cx="19.5" cy="19.5" r="2.8" fill="#34D399" />
            </svg>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-3xl xl:text-[34px] font-semibold tracking-tight leading-[1.12] text-[#f7f8f8]">
            {headline}
          </h2>
          <p className="text-sm text-[#8a8f98] leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Tasteful Footer */}
      <div className="relative z-10 flex items-center justify-between text-xs text-[#6e747e]">
        <span>© {new Date().getFullYear()} Affynk</span>
        <div className="flex items-center gap-4">
          <Link href="/security" className="hover:text-[#f7f8f8] transition-colors">Security</Link>
          <Link href="/privacy" className="hover:text-[#f7f8f8] transition-colors">Privacy</Link>
          <Link href="/terms" className="hover:text-[#f7f8f8] transition-colors">Terms</Link>
        </div>
      </div>
    </aside>
  );
}

export function AuthLayout({
  brandHeadline,
  brandDescription,
  backHref = '/',
  backLabel = 'Home',
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased">
      <AuthBrandPanel headline={brandHeadline} description={brandDescription} />

      <div className="lg:col-span-6 xl:col-span-6 flex flex-col min-h-screen">
        {/* Top bar (compact brand on mobile, utility controls on all sizes) */}
        <header className="px-5 sm:px-8 h-16 flex items-center justify-between border-b border-[var(--border-hairline)] lg:border-b-0">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2">
            <AffynkLogo size={20} variant="auto" showWordmark />
          </Link>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Link
              href={backHref}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
            </Link>
          </div>
        </header>

        {/* Centered Form Area */}
        <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className="w-full max-w-[400px] space-y-6">{children}</div>
        </main>

        {/* Mobile Footer */}
        <footer className="lg:hidden px-5 py-4 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>OverlaySEO by affynk</span>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function AuthPageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="space-y-1.5">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">{title}</h1>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{subtitle}</p>
    </div>
  );
}

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function AuthInput({ label, icon, rightSlot, className = '', type, ...props }: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={props.id} className="text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </label>
        {rightSlot}
      </div>
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] focus-within:border-[var(--border-strong)] focus-within:bg-[var(--bg-page)] transition-colors">
        {icon && <span className="text-[var(--text-muted)] shrink-0">{icon}</span>}
        <input
          {...props}
          type={effectiveType}
          className={`w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none ${className}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthPrimaryButton({
  loading,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className="w-full py-2.5 px-4 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold hover:opacity-90 active:scale-[0.99] disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function AuthDivider({ label = 'or' }: { label?: string }) {
  return (
    <div className="relative flex items-center py-1">
      <div className="flex-1 border-t border-[var(--border-hairline)]" />
      <span className="px-3 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">{label}</span>
      <div className="flex-1 border-t border-[var(--border-hairline)]" />
    </div>
  );
}
