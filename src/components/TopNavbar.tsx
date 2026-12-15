'use client';
import React, { useState } from 'react';
import { Search, Download, Globe, ArrowLeft, MoreHorizontal, X, Settings, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { AffynkLogo } from '@/components/AffynkLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

interface TopNavbarProps {
  isScanning: boolean;
  onOpenModal: (m: 'serp' | 'export') => void;
  domain?: string;
  globalScore?: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ isScanning, onOpenModal, domain, globalScore }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scoreColor = globalScore !== undefined
    ? globalScore >= 75 ? 'text-emerald-400' : globalScore >= 50 ? 'text-amber-400' : 'text-rose-400'
    : 'text-[#8a8f98]';

  return (
    <header className="relative flex items-center justify-between gap-2 px-3 sm:px-4 h-12 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/95 backdrop-blur-md sticky top-0 z-30 shrink-0 transition-colors duration-300">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link
          href="/dashboard"
          aria-label="Back to Dashboard"
          className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs font-medium group shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>

        <div className="w-px h-4 bg-[var(--border-hairline)] shrink-0" />

        <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 rounded-md bg-[#08090a] flex items-center justify-center shrink-0">
            <AffynkLogo size={16} variant="light" />
          </div>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="font-semibold text-xs sm:text-sm text-[var(--text-primary)] tracking-tight">
              OverlaySEO
            </span>
            <span className="text-[11px] text-[var(--text-secondary)] hidden 2xl:inline font-normal">
              Studio
            </span>
          </div>
        </Link>

        {/* Unified Workspace Navigation */}
        <nav aria-label="Workspace navigation" className="hidden lg:flex items-center gap-1 ml-1 pl-2.5 border-l border-[var(--border-hairline)] shrink-0">
          <Link href="/dashboard" className="px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors">
            Overview
          </Link>
          <Link href="/dashboard/tool" className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)]">
            Studio
          </Link>
          <Link href="/onboarding" className="px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors">
            Onboarding
          </Link>
          <Link href="/dashboard/account" className="px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors">
            Account
          </Link>
        </nav>

        {(domain || isScanning) && (
          <div className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-md">
            {isScanning ? (
              <>
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[11px] text-emerald-500 font-medium">Scanning…</span>
              </>
            ) : domain ? (
              <>
                <Globe className="w-3 h-3 text-[var(--text-muted)]" />
                <span className="text-[11px] text-[var(--text-secondary)] font-mono">{domain}</span>
              </>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {globalScore !== undefined && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-lg shrink-0 tabular-nums">
            <span className="hidden sm:inline text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-medium">Score</span>
            <span className={`text-xs sm:text-sm font-semibold ${scoreColor}`}>{globalScore}</span>
            <span className="text-[10px] text-[var(--text-muted)]">/100</span>
          </div>
        )}

        <ThemeToggle compact />

        {/* Desktop Action Buttons */}
        <button
          type="button"
          onClick={() => onOpenModal('serp')}
          aria-label="SERP Preview"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] rounded-lg text-xs font-medium transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span>SERP Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenModal('export')}
          aria-label="Export"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--btn-primary-bg)] hover:opacity-90 text-[var(--btn-primary-text)] rounded-lg text-xs font-semibold transition-opacity cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>

        <Link
          href="/dashboard/settings"
          aria-label="AI & MCP Settings"
          title="AI Providers & MCP Settings"
          className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
        </Link>

        {/* Mobile Actions Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Studio actions"
          aria-expanded={mobileMenuOpen}
          className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <MoreHorizontal className="w-4 h-4" />}
        </button>

        <div className="hidden xl:flex items-center gap-2 text-[10px] text-[var(--text-muted)] font-mono border-l border-[var(--border-hairline)] pl-3 ml-1">
          {[['1-5', 'nodes'], ['O', 'patch'], ['U', 'undo']].map(([key, label]) => (
            <div key={key} className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded text-[10px] text-[var(--text-secondary)]">{key}</kbd>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Actions Popover */}
      {mobileMenuOpen && (
        <div className="sm:hidden absolute right-3 top-13 z-50 w-48 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] shadow-2xl p-1.5 space-y-1">
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); onOpenModal('serp'); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            SERP Preview
          </button>
          <button
            type="button"
            onClick={() => { setMobileMenuOpen(false); onOpenModal('export'); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            Export Report
          </button>
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-primary)]"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[var(--text-secondary)]" /> Dashboard Overview
          </Link>
          <Link
            href="/dashboard/settings"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            AI &amp; MCP Settings
          </Link>
        </div>
      )}
    </header>
  );
};
