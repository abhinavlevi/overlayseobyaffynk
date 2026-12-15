'use client';
import React, { useEffect, useRef, useState } from 'react';
import { X, Globe, Sparkles, Search, ExternalLink, CheckCircle2 } from 'lucide-react';

interface SerpModalProps {
  isOpen: boolean;
  onClose: () => void;
  metaDescription: string;
  heroHeadline: string;
  featureDescription: string;
  pricingSubtext: string;
  domain?: string;
}

type SerpTab = 'google' | 'chatgpt' | 'perplexity';

export default function SerpModal({
  isOpen,
  onClose,
  metaDescription,
  heroHeadline,
  featureDescription,
  pricingSubtext,
  domain = 'affynk.com',
}: SerpModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTab, setActiveTab] = useState<SerpTab>('google');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => { pressedOutside = outside(e); };
    const onUp = (e: PointerEvent) => { if (pressedOutside && outside(e)) onClose(); };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  const truncatedMeta = metaDescription.length > 160
    ? metaDescription.slice(0, 157) + '...'
    : metaDescription || 'No summary set yet. Search engines will pull text automatically from your page.';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      onClose={onClose}
      aria-labelledby="serp-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)] shadow-2xl p-0"
    >
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center">
            <Search className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <div>
            <h1 id="serp-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Search &amp; AI Preview
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Simulated preview of how your page may appear in Google, ChatGPT &amp; Perplexity
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-1 px-5 sm:px-6 pt-3 border-b border-[var(--border-hairline)]">
        {([
          { id: 'google', label: 'Google Search' },
          { id: 'chatgpt', label: 'ChatGPT Search' },
          { id: 'perplexity', label: 'Perplexity' },
        ] as const).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-medium rounded-t-lg border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[var(--text-primary)] text-[var(--text-primary)] bg-[var(--bg-elevated)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-6 max-h-[60vh] overflow-y-auto space-y-4">
        {activeTab === 'google' && (
          <div className="rounded-xl bg-white p-5 text-zinc-900 border border-zinc-200 space-y-2">
            <div className="flex items-center gap-2.5 text-xs">
              <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center">
                <Globe className="w-3.5 h-3.5 text-zinc-600" />
              </div>
              <div>
                <div className="font-semibold text-zinc-800 leading-tight">{domain}</div>
                <div className="text-[11px] text-zinc-500">https://{domain}</div>
              </div>
            </div>
            <h2 className="text-lg font-medium text-[#1a0dab] leading-snug pt-1">
              {heroHeadline || `${domain}`}
            </h2>
            <p className="text-sm text-[#4d5156] leading-relaxed">{truncatedMeta}</p>
            <div className="pt-2 text-xs text-zinc-500 border-t border-zinc-100">
              Summary length: <strong>{metaDescription.length}/160 characters</strong>
            </div>
          </div>
        )}

        {activeTab === 'chatgpt' && (
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Simulated ChatGPT Answer
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">Preview only</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">{heroHeadline}</strong>{' '}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-primary)]">
                Source: {domain} <ExternalLink className="w-2.5 h-2.5" />
              </span>
            </p>
            {featureDescription && (
              <p className="text-xs text-[var(--text-secondary)] border-l-2 border-[var(--border-strong)] pl-3">
                {featureDescription}
              </p>
            )}
            {pricingSubtext && (
              <div className="p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{pricingSubtext}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'perplexity' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { idx: 1, title: heroHeadline.slice(0, 42) + '…', tag: 'Main Headline' },
                { idx: 2, title: (featureDescription || 'Page details').slice(0, 42) + '…', tag: 'Features' },
                { idx: 3, title: (pricingSubtext || 'Supporting proof').slice(0, 42) + '…', tag: 'Context' },
              ].map(card => (
                <div key={card.idx} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">[{card.idx}] {domain}</span>
                    <span className="text-[var(--text-muted)]">{card.tag}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{card.title}</p>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] leading-relaxed">
              {heroHeadline} <strong>[1]</strong> {featureDescription} <strong>[2]</strong> {pricingSubtext} <strong>[3]</strong>
            </div>
          </div>
        )}

        <p className="text-[11px] text-[var(--text-muted)]">
          Simulated preview based on your current page copy. Actual search snippets and AI citations depend on each engine&apos;s live ranking systems.
        </p>
      </div>

      <div className="flex justify-end px-5 sm:px-6 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Close
        </button>
      </div>
    </dialog>
  );
}
