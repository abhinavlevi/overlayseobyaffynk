'use client';
import React, { useEffect, useRef } from 'react';
import { X, Download, FileCode2, FileText, ArrowRight } from 'lucide-react';
import { NodeData } from '@/types/types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodeData: NodeData[];
  onAddLog: (msg: string) => void;
}

export default function ExportModal({ isOpen, onClose, nodeData, onAddLog }: ExportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Fallback light-dismiss for Safari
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

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    const md = [
      '# OverlaySEO Executive Optimization Report',
      `Generated: ${new Date().toISOString()}`,
      '',
      ...nodeData.flatMap(n => [
        `## ${n.name} (\`${n.selector}\`)`,
        `- **Status:** ${n.optimized ? 'Optimized' : 'Original'}`,
        `- **Original:** ${n.original}`,
        `- **Current:** ${n.current}`,
        '',
      ]),
    ].join('\n');
    downloadFile(md, 'overlayseo-report.md', 'text/markdown');
    onAddLog('[EXPORT] Downloaded Markdown Executive Report (overlayseo-report.md)');
  };

  const handleDownloadJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      nodes: nodeData.map(n => ({
        id: n.id,
        selector: n.selector,
        name: n.name,
        optimized: n.optimized,
        original: n.original,
        current: n.current,
        originalScores: n.originalScores,
        variantScores: n.variantScores,
      })),
    };
    downloadFile(JSON.stringify(payload, null, 2), 'overlayseo-payload.json', 'application/json');
    onAddLog('[EXPORT] Exported JSON Payload Schema (overlayseo-payload.json)');
  };

  const optimizedCount = nodeData.filter(n => n.optimized).length;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      onClose={onClose}
      aria-labelledby="export-modal-title"
      className="m-auto w-full max-w-3xl rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl p-0 backdrop:bg-black/75"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
            <Download className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h1 id="export-modal-title" className="text-sm font-bold text-zinc-100">
              Export Optimization Executive Report
            </h1>
            <p className="text-[11px] text-zinc-500">
              {optimizedCount} of {nodeData.length} inspectable nodes optimized
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close export modal"
          className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
        {nodeData.map(node => (
          <div key={node.id} className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-200">{node.name}</span>
                <code className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                  {node.selector}
                </code>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                node.optimized
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800'
              }`}>
                {node.optimized ? 'Optimized' : 'Unchanged'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-zinc-950/80 border border-zinc-800/70">
                <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 mb-1">Original Copy</div>
                <p className="text-zinc-400 leading-relaxed">{node.original}</p>
              </div>
              <div className={`p-3 rounded-lg border ${
                node.optimized
                  ? 'bg-emerald-950/20 border-emerald-500/25'
                  : 'bg-zinc-950/80 border-zinc-800/70'
              }`}>
                <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                  <ArrowRight className="w-2.5 h-2.5" /> Multi-Engine Output
                </div>
                <p className="text-zinc-200 leading-relaxed">{node.current}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-zinc-900 bg-zinc-900/30">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
        >
          Close
        </button>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-100 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            Download Markdown Report
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-extrabold text-zinc-950 transition-colors cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Export JSON Payload Schema
          </button>
        </div>
      </div>
    </dialog>
  );
}
