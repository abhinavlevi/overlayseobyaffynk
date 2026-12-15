'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronsUpDown,
  Globe,
  Lock,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { useToast } from '@/components/feedback/ToastProvider';

interface WorkspaceRow {
  id: string;
  name: string;
  role: string;
  primary_root_domain?: string | null;
}

interface WorkspaceEntitlementInfo {
  allowed: boolean;
  planName: string;
  limit: number;
  used: number;
  upgradePlan: string | null;
  reason?: string;
}

export function WorkspaceSwitcher({
  workspaceName,
  activeDomain,
  domainVerified,
  collapsed,
}: {
  workspaceName?: string;
  activeDomain?: string;
  domainVerified?: boolean;
  collapsed?: boolean;
}) {
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const [workspaces, setWorkspaces] = useState<WorkspaceRow[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<WorkspaceEntitlementInfo | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadWorkspaces = () => {
    fetch('/api/workspaces')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.ok) return;
        setWorkspaces(Array.isArray(d.workspaces) ? d.workspaces : []);
        setActiveId(d.activeWorkspaceId || null);
        if (d.entitlements?.workspaces) {
          setEntitlement(d.entitlements.workspaces);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadWorkspaces();
  }, []);

  const handleSwitch = async (targetId: string) => {
    if (targetId === activeId) {
      setOpen(false);
      return;
    }
    try {
      const res = await fetch('/api/workspaces', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId: targetId }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Could not switch workspace');
      }
      setOpen(false);
      window.location.reload();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Switch failed',
        description: err instanceof Error ? err.message : 'Unable to switch workspace.',
      });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Unable to create workspace');
      }
      setNewName('');
      setCreating(false);
      setOpen(false);
      window.location.assign('/onboarding');
    } catch (err) {
      notify({
        tone: 'warning',
        title: 'Workspace limit',
        description: err instanceof Error ? err.message : 'Upgrade required to add more workspaces.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={`${workspaceName || 'Workspace'} · ${activeDomain || 'No domain connected'}`}
        aria-label={`Workspace: ${workspaceName || 'Active Workspace'}`}
        className="w-10 h-10 mx-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex items-center justify-center relative hover:border-[var(--border-strong)] transition-colors cursor-pointer"
      >
        <Globe className="w-4 h-4 text-emerald-500" />
        {typeof domainVerified === 'boolean' && (
          <span
            className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-elevated)] ${
              domainVerified ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
        )}
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 space-y-1 hover:border-[var(--border-strong)] transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] truncate">
            {workspaceName || 'Active Workspace'}
          </span>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] truncate">
            <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">{activeDomain || 'No website connected'}</span>
          </div>
          {typeof domainVerified === 'boolean' && (
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-medium shrink-0 ${
                domainVerified ? 'text-emerald-500' : 'text-amber-500'
              }`}
            >
              {domainVerified ? <CheckCircle2 className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
            </span>
          )}
        </div>
        {entitlement && (
          <div className="text-[10px] text-[var(--text-muted)] pt-0.5">
            {entitlement.planName} Plan · {entitlement.used}/{entitlement.limit} workspace
          </div>
        )}
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] shadow-xl p-2 space-y-2">
          <div className="space-y-0.5 max-h-48 overflow-y-auto">
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => handleSwitch(ws.id)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                  ws.id === activeId
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate">{ws.name}</div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                    {ws.primary_root_domain || 'Pending domain'} · {ws.role}
                  </div>
                </div>
                {ws.id === activeId && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--border-hairline)]">
            {entitlement && !entitlement.allowed ? (
              <div className="px-2 py-1.5 rounded-lg bg-[var(--bg-elevated)] text-[11px] text-[var(--text-muted)] flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  {entitlement.planName} limit reached ({entitlement.used}/{entitlement.limit}). Upgrade to{' '}
                  {entitlement.upgradePlan || 'a higher plan'} for more workspaces.
                </span>
              </div>
            ) : creating ? (
              <form onSubmit={handleCreate} className="space-y-1.5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="New workspace name"
                  maxLength={60}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-xs focus:outline-none"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-semibold cursor-pointer"
                  >
                    {submitting ? 'Creating…' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreating(false)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] text-[11px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New workspace
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
