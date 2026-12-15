'use client';
import React from 'react';
import { CheckCircle2, AlertTriangle, Info, Undo2, X } from 'lucide-react';
import { ToastInfo } from '@/types/types';

interface ToastFeedProps {
  toasts: ToastInfo[];
  onDismiss?: (id: number) => void;
}

const TOAST_ICONS = {
  success: <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />,
  info: <Info className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />,
  warning: <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />,
  undo: <Undo2 className="w-4 h-4 shrink-0 text-[var(--text-primary)]" />,
};

export const ToastFeed: React.FC<ToastFeedProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-primary)] shadow-2xl pointer-events-auto text-xs font-medium"
        >
          {TOAST_ICONS[t.type] || TOAST_ICONS.info}
          <span className="flex-1 leading-snug">{t.message}</span>
          {onDismiss && (
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
};
