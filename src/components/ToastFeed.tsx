'use client';
import React from 'react';
import { CheckCircle2, AlertTriangle, Info, Undo2, X } from 'lucide-react';
import { ToastInfo } from '@/types/types';

interface ToastFeedProps {
  toasts: ToastInfo[];
  onDismiss?: (id: number) => void;
}

const TOAST_CONFIG = {
  success: {
    icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
    cls: 'border-emerald-500/30 bg-emerald-950/85 text-emerald-300',
  },
  info: {
    icon: <Info className="w-4 h-4 shrink-0" />,
    cls: 'border-zinc-700/70 bg-zinc-900/90 text-zinc-200',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
    cls: 'border-amber-500/30 bg-amber-950/85 text-amber-300',
  },
  undo: {
    icon: <Undo2 className="w-4 h-4 shrink-0" />,
    cls: 'border-indigo-500/30 bg-indigo-950/85 text-indigo-300',
  },
};

export const ToastFeed: React.FC<ToastFeedProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map(t => {
        const cfg = TOAST_CONFIG[t.type] || TOAST_CONFIG.info;
        return (
          <div key={t.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl shadow-black/60 backdrop-blur-xl pointer-events-auto text-xs font-semibold ${cfg.cls}`}>
            {cfg.icon}
            <span className="flex-1 leading-snug">{t.message}</span>
            {onDismiss && (
              <button type="button" onClick={() => onDismiss(t.id)}
                className="opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
