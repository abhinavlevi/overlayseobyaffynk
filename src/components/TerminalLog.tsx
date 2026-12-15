'use client';
import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2, ChevronRight } from 'lucide-react';

interface TerminalLogProps {
  activityLogs: string[];
  terminalEndRef: React.RefObject<HTMLDivElement | null>;
  onClearLogs: () => void;
}

const LOG_COLORS: Record<string, string> = {
  '[CRAWLER]': 'text-cyan-400',
  '[PARSER]': 'text-blue-400',
  '[SCORER]': 'text-violet-400',
  '[DONE]': 'text-emerald-400',
  '[SCORES]': 'text-emerald-300',
  '[OPTIMIZE]': 'text-emerald-400',
  '[UNDO]': 'text-amber-400',
  '[REVERT]': 'text-amber-400',
  '[REVERT ALL]': 'text-amber-400',
  '[ERROR]': 'text-rose-400',
  '[HOTKEY]': 'text-purple-400',
  '[NAV]': 'text-indigo-400',
  '[INSPECT]': 'text-teal-400',
  '[EXPORT]': 'text-emerald-300',
  '[MODE]': 'text-indigo-300',
  '[Init]': 'text-zinc-500',
};

function getLogColor(log: string): string {
  for (const [key, color] of Object.entries(LOG_COLORS)) {
    if (log.includes(key)) return color;
  }
  return 'text-zinc-400';
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ activityLogs, terminalEndRef, onClearLogs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activityLogs]);

  return (
    <div className="h-full flex flex-col bg-zinc-950 border border-zinc-800/80 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-zinc-800/80 bg-zinc-900/40 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-emerald-500/80" />
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest">Agent Log</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>
        <button type="button" onClick={onClearLogs}
          className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer">
          <Trash2 className="w-3 h-3" /> Clear
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1 font-mono">
        {activityLogs.length === 0 ? (
          <div className="text-[10px] text-zinc-600 italic">No activity yet.</div>
        ) : (
          activityLogs.map((log, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <ChevronRight className="w-2.5 h-2.5 text-emerald-600/60 shrink-0 mt-0.5" />
              <span className={`text-[10px] leading-relaxed ${getLogColor(log)} break-all`}>{log}</span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
