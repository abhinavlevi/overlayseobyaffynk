'use client';
import React from 'react';
import { Search, Download, Globe, ArrowLeft } from 'lucide-react';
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
  const scoreColor = globalScore !== undefined
    ? globalScore >= 75 ? 'text-emerald-400' : globalScore >= 50 ? 'text-amber-400' : 'text-rose-400'
    : 'text-[#8a8f98]';

  return (
    <header className="flex items-center justify-between gap-2 px-3 sm:px-4 h-12 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/95 backdrop-blur-md sticky top-0 z-30 shrink-0 transition-colors duration-300">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs font-medium group shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">Home</span>
        </Link>

        <div className="w-px h-4 bg-[var(--border-hairline)] shrink-0" />

        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-[#08090a] flex items-center justify-center shrink-0">
            <AffynkLogo size={16} />
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-semibold text-xs sm:text-sm text-[var(--text-primary)] tracking-tight truncate">
              OverlaySEO
            </span>
            <span className="text-[11px] text-[var(--text-secondary)] hidden sm:inline font-normal shrink-0">
              by affynk
            </span>
          </div>
        </div>

        {(domain || isScanning) && (
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-md">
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

      {globalScore !== undefined && (
        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-lg shrink-0 tabular-nums">
          <span className="hidden sm:inline text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-medium">Score</span>
          <span className={`text-xs sm:text-sm font-semibold ${scoreColor}`}>{globalScore}</span>
          <span className="text-[10px] text-[var(--text-muted)]">/100</span>
        </div>
      )}

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <ThemeToggle compact />
        <button
          type="button"
          onClick={() => onOpenModal('serp')}
          aria-label="SERP Preview"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] rounded-lg text-xs font-medium transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span className="hidden sm:inline">SERP Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenModal('export')}
          aria-label="Export"
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[var(--btn-primary-bg)] hover:opacity-90 text-[var(--btn-primary-text)] rounded-lg text-xs font-semibold transition-opacity cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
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
    </header>
  );
};
