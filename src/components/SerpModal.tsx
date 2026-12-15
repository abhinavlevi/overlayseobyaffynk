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
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss for browsers without closedby="any" (e.g. Safari)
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
    : metaDescription || 'No meta description set. Search engines will auto-extract a snippet from page body copy.';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      onClose={onClose}
      aria-labelledby="serp-modal-title"
      className="m-auto w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl p-0 backdrop:bg-black/75"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
            <Search className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h1 id="serp-modal-title" className="text-sm font-bold text-zinc-100">
              Multi-Engine SERP & AI Citation Emulator
            </h1>
            <p className="text-[11px] text-zinc-500">Live preview across Google, ChatGPT Search & Perplexity</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close SERP preview"
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Engine Tabs */}
      <div className="flex gap-1 px-6 pt-4 border-b border-zinc-900">
        {([
          { id: 'google', label: 'Google SERP' },
          { id: 'chatgpt', label: 'ChatGPT Search' },
          { id: 'perplexity', label: 'Perplexity Grid' },
        ] as const).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-500 text-emerald-400 bg-zinc-900/60'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="p-6 max-h-[65vh] overflow-y-auto">
        {activeTab === 'google' && (
          <div className="rounded-2xl bg-white p-6 text-zinc-900 shadow-inner space-y-2">
            <div className="flex items-center gap-2.5 text-xs">
              <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center">
                <Globe className="w-3.5 h-3.5 text-zinc-600" />
              </div>
              <div>
                <div className="font-semibold text-zinc-800 leading-tight">{domain}</div>
                <div className="text-[11px] text-zinc-500">https://{domain} › overview</div>
              </div>
            </div>
            <h2 className="text-xl font-medium text-[#1a0dab] hover:underline cursor-pointer leading-snug pt-1">
              {heroHeadline || `${domain} — Enterprise Platform`}
            </h2>
            <p className="text-sm text-[#4d5156] leading-relaxed">
              {truncatedMeta}
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs text-zinc-500 border-t border-zinc-100 mt-3">
              <span>Meta length: <strong className={metaDescription.length <= 160 && metaDescription.length >= 110 ? 'text-emerald-600' : 'text-amber-600'}>{metaDescription.length}/160 chars</strong></span>
              <span>•</span>
              <span>Rich Sitelinks: Eligible</span>
            </div>
          </div>
        )}

        {activeTab === 'chatgpt' && (
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-zinc-200">ChatGPT Search Answer</span>
              <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Grounded Citation
              </span>
            </div>
            <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
              <p>
                Based on verified documentation, <strong className="text-white">{heroHeadline}</strong>{' '}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700 text-[11px] font-medium text-emerald-300 align-middle">
                  Source: {domain} <ExternalLink className="w-2.5 h-2.5" />
                </span>
              </p>
              {featureDescription && (
                <p className="text-zinc-400 text-xs leading-relaxed border-l-2 border-emerald-500/40 pl-3">
                  {featureDescription}
                </p>
              )}
              {pricingSubtext && (
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pricingSubtext}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'perplexity' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { idx: 1, title: heroHeadline.slice(0, 42) + '…', tag: 'Primary Entity' },
                { idx: 2, title: featureDescription.slice(0, 42) + '…', tag: 'Capabilities' },
                { idx: 3, title: pricingSubtext.slice(0, 42) + '…', tag: 'Scale Proof' },
              ].map(card => (
                <div key={card.idx} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-emerald-400 font-bold">[{card.idx}] {domain}</span>
                    <span className="text-zinc-500">{card.tag}</span>
                  </div>
                  <p className="text-xs text-zinc-300 font-medium line-clamp-2">{card.title}</p>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2 text-xs text-zinc-300 leading-relaxed">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Synthesized Perplexity Summary</div>
              <p>
                {heroHeadline} <sup className="text-emerald-400 font-bold">[1]</sup>{' '}
                {featureDescription} <sup className="text-emerald-400 font-bold">[2]</sup>{' '}
                {pricingSubtext} <sup className="text-emerald-400 font-bold">[3]</sup>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-end px-6 py-3 border-t border-zinc-900 bg-zinc-900/30">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 transition-colors cursor-pointer"
        >
          Close Preview
        </button>
      </div>
    </dialog>
  );
}
