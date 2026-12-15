'use client';
import React, { useEffect, useRef } from 'react';
import { X, Download, FileCode2, FileText, ArrowRight } from 'lucide-react';
import { NodeData } from '@/types/types';
import { StatusBadge } from '@/components/ui/DesignSystem';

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
      '# OverlaySEO by affynk — Improvement Report',
      `Generated: ${new Date().toISOString()}`,
      '',
      ...nodeData.flatMap(n => [
        `## ${n.name} (\`${n.selector}\`)`,
        `- **Status:** ${n.optimized ? 'Improved' : 'Original'}`,
        `- **Original:** ${n.original}`,
        `- **Updated:** ${n.current}`,
        '',
      ]),
    ].join('\n');
    downloadFile(md, 'overlayseo-report.md', 'text/markdown');
    onAddLog('[EXPORT] Downloaded Markdown Report (overlayseo-report.md)');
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
    onAddLog('[EXPORT] Exported JSON Payload (overlayseo-payload.json)');
  };

  const optimizedCount = nodeData.filter(n => n.optimized).length;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      onClose={onClose}
      aria-labelledby="export-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-primary)] shadow-2xl p-0"
    >
      <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center">
            <Download className="w-4 h-4 text-[var(--text-primary)]" />
          </div>
          <div>
            <h1 id="export-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Export Improvements Report
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {optimizedCount} of {nodeData.length} page elements improved in this session
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close export modal"
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 sm:p-6 max-h-[60vh] overflow-y-auto space-y-3">
        {nodeData.map(node => (
          <div key={node.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{node.name}</span>
                <code className="text-[11px] font-mono text-[var(--text-muted)] bg-[var(--bg-page)] px-2 py-0.5 rounded border border-[var(--border-hairline)]">
                  {node.selector}
                </code>
              </div>
              <StatusBadge severity={node.optimized ? 'pass' : 'info'} label={node.optimized ? 'Improved' : 'Unchanged'} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)]">
                <div className="text-[11px] font-medium text-[var(--text-muted)] mb-1">Original text</div>
                <p className="text-[var(--text-secondary)] leading-relaxed">{node.original}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)]">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-primary)] mb-1">
                  <ArrowRight className="w-3 h-3" /> Updated text
                </div>
                <p className="text-[var(--text-primary)] leading-relaxed">{node.current}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          Close
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Download Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Download JSON
          </button>
        </div>
      </div>
    </dialog>
  );
}
