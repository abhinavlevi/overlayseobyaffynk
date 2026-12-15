'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, ChevronDown, ChevronRight } from 'lucide-react';

// ─── Status Badge (Icon + Text, never color alone) ────────────────────────────
export type StatusSeverity = 'pass' | 'warn' | 'fail' | 'info';

export const StatusBadge: React.FC<{ severity: StatusSeverity; label: string }> = ({ severity, label }) => {
  const styles: Record<StatusSeverity, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
    pass: {
      icon: <CheckCircle2 className="w-3 h-3 shrink-0" />,
      color: 'var(--status-success)',
      bg: 'var(--status-success-bg)',
      border: 'var(--status-success-border)',
    },
    warn: {
      icon: <AlertTriangle className="w-3 h-3 shrink-0" />,
      color: 'var(--status-warning)',
      bg: 'var(--status-warning-bg)',
      border: 'var(--status-warning-border)',
    },
    fail: {
      icon: <XCircle className="w-3 h-3 shrink-0" />,
      color: 'var(--status-error)',
      bg: 'var(--status-error-bg)',
      border: 'var(--status-error-border)',
    },
    info: {
      icon: <Info className="w-3 h-3 shrink-0" />,
      color: 'var(--text-secondary)',
      bg: 'var(--bg-subtle)',
      border: 'var(--border-hairline)',
    },
  };

  const s = styles[severity];
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium"
      style={{ color: s.color, background: s.bg, borderColor: s.border }}
    >
      {s.icon}
      <span>{label}</span>
    </span>
  );
};

// ─── Progressive Disclosure Issue Card (Level 1 -> Level 2 -> Level 3) ──────
interface ProgressiveIssueProps {
  severity: StatusSeverity;
  headline: string;
  whyItMatters: string;
  recommendedFix: string;
  technicalDetails?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const ProgressiveIssueCard: React.FC<ProgressiveIssueProps> = ({
  severity,
  headline,
  whyItMatters,
  recommendedFix,
  technicalDetails,
  actionLabel,
  onAction,
}) => {
  const [showTech, setShowTech] = useState(false);

  const severityLabel: Record<StatusSeverity, string> = {
    fail: 'High priority',
    warn: 'Medium priority',
    pass: 'Looking good',
    info: 'Note',
  };

  return (
    <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] space-y-2.5 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-xs font-semibold text-[var(--text-primary)] leading-snug">{headline}</h4>
        <StatusBadge severity={severity} label={severityLabel[severity]} />
      </div>

      {/* Level 1: Simple explanation */}
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{whyItMatters}</p>

      {/* Level 2: Recommended action */}
      {severity !== 'pass' && (
        <div className="p-2.5 rounded-lg bg-[var(--bg-page)] border border-[var(--border-hairline)] space-y-1">
          <div className="text-[11px] font-semibold text-[var(--text-primary)]">What to do</div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{recommendedFix}</p>
        </div>
      )}

      {/* Actions + Level 3 Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {technicalDetails ? (
          <button
            type="button"
            onClick={() => setShowTech((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showTech ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            <span>{showTech ? 'Hide technical details' : 'See technical details'}</span>
          </button>
        ) : <span />}

        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="px-2.5 py-1 rounded-md bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
      </div>

      {/* Level 3: Technical Evidence */}
      {showTech && technicalDetails && (
        <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--text-secondary)] break-words leading-relaxed">
          {technicalDetails}
        </div>
      )}
    </div>
  );
};

// ─── Score Ring ───────────────────────────────────────────────────────────────
export const ScoreRing: React.FC<{ score: number; size?: number; stroke?: number; label?: string }> = ({
  score,
  size = 64,
  stroke = 5,
  label,
}) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? 'var(--status-success)' : score >= 50 ? 'var(--status-warning)' : 'var(--status-error)';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-hairline)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold tabular-nums text-[var(--text-primary)]">{score}</span>
        </div>
      </div>
      {label && <span className="text-[11px] font-medium text-[var(--text-secondary)]">{label}</span>}
    </div>
  );
};
