'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Building2,
  Check,
  Copy,
  CreditCard,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { DomainVerificationCard } from '@/components/onboarding/DomainVerificationCard';
import { CustomSelect } from '@/components/ui/FormControls';
import { useToast } from '@/components/feedback/ToastProvider';
import {
  CONFIGURABLE_PERMISSIONS,
  evaluateWorkspacePolicy,
  type CustomPermissions,
  type WorkspacePermission,
} from '@/lib/saas/rbac';
import { DEFAULT_PLAN_CATALOG } from '@/lib/saas/planCatalog';
import { getCountryOptions } from '@/lib/i18n/locations';

type TabKey = 'general' | 'domain' | 'team' | 'permissions' | 'billing' | 'activity';

interface MemberRow {
  user_id: string;
  role: string;
  status?: string;
  custom_permissions?: CustomPermissions;
  created_at: string;
  profiles?: { email?: string; full_name?: string } | Array<{ email?: string; full_name?: string }>;
}

interface InvitationRow {
  id: string;
  email: string;
  role: string;
  status: string;
  expires_at: string;
}

export default function WorkspaceSettingsPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [tab, setTab] = useState<TabKey>('general');
  const [loading, setLoading] = useState(true);

  const [role, setRole] = useState<string>('viewer');
  const [workspace, setWorkspace] = useState<Record<string, unknown> | null>(null);
  const [website, setWebsite] = useState<Record<string, unknown> | null>(null);
  const [verificationHistory, setVerificationHistory] = useState<Array<Record<string, unknown>>>([]);
  const [activityLogs, setActivityLogs] = useState<Array<Record<string, unknown>>>([]);
  const [subscription, setSubscription] = useState<{ plan?: Record<string, unknown>; status?: string } | null>(null);
  const [entitlements, setEntitlements] = useState<Record<string, { used: number; limit: number; planName: string }>>({});

  // General form
  const [wsName, setWsName] = useState('');
  const [wsDesc, setWsDesc] = useState('');
  const [savingGeneral, setSavingGeneral] = useState(false);

  // Danger zone
  const [transferTarget, setTransferTarget] = useState('');
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [transferring, setTransferring] = useState(false);
  const [requestingDelete, setRequestingDelete] = useState(false);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);

  // Team
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [inviting, setInviting] = useState(false);
  const [latestInviteUrl, setLatestInviteUrl] = useState<string | null>(null);

  // ABAC
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [savingAbac, setSavingAbac] = useState(false);

  // Billing
  const [billingDetails, setBillingDetails] = useState({
    billing_email: '',
    billing_name: '',
    company_name: '',
    tax_id: '',
    country: '',
  });
  const [invoices, setInvoices] = useState<Array<Record<string, unknown>>>([]);
  const [savingBilling, setSavingBilling] = useState(false);
  const [currentPlanId, setCurrentPlanId] = useState<string>('free');
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly');
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null);

  // Activity filter
  const [activityFilter, setActivityFilter] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, membersRes, billingRes] = await Promise.all([
        fetch('/api/workspaces/settings').then((r) => r.json()),
        fetch('/api/workspaces/members').then((r) => r.json()),
        fetch('/api/workspaces/billing').then((r) => r.json()).catch(() => null),
      ]);

      if (settingsRes?.error === 'Unauthorized') {
        router.replace('/login?next=/dashboard/workspace');
        return;
      }

      if (settingsRes?.ok) {
        setRole(settingsRes.role || 'viewer');
        setWorkspace(settingsRes.workspace || null);
        setWsName(String(settingsRes.workspace?.name || ''));
        setWsDesc(String(settingsRes.workspace?.description || ''));
        setWebsite(settingsRes.website || null);
        setVerificationHistory(settingsRes.verificationHistory || []);
        setActivityLogs(settingsRes.activityLogs || []);
        setSubscription(settingsRes.subscription || null);
        setEntitlements(settingsRes.entitlements || {});
      }

      if (membersRes?.ok) {
        const list = (membersRes.members || []) as MemberRow[];
        setMembers(list);
        setInvitations(membersRes.invitations || []);
        const nonOwner = list.find((m) => m.role !== 'owner');
        if (nonOwner && !selectedMemberId) setSelectedMemberId(nonOwner.user_id);
      }

      if (billingRes?.ok) {
        if (billingRes.subscription?.plan?.id) {
          setCurrentPlanId(String(billingRes.subscription.plan.id));
        }
        if (billingRes.billingDetails) {
          setBillingDetails({
            billing_email: billingRes.billingDetails.billing_email || '',
            billing_name: billingRes.billingDetails.billing_name || '',
            company_name: billingRes.billingDetails.company_name || '',
            tax_id: billingRes.billingDetails.tax_id || '',
            country: billingRes.billingDetails.country || '',
          });
        }
        setInvoices(billingRes.invoices || []);
      }
    } finally {
      setLoading(false);
    }
  }, [router, selectedMemberId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const canRename = evaluateWorkspacePolicy({ role, permission: 'workspace:rename' }).allowed;
  const canManageMembers = evaluateWorkspacePolicy({ role, permission: 'members:manage' }).allowed;
  const canManageAbac = evaluateWorkspacePolicy({ role, permission: 'permissions:manage' }).allowed;
  const canViewBilling = evaluateWorkspacePolicy({ role, permission: 'billing:view' }).allowed;
  const isOwner = role === 'owner';

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGeneral(true);
    try {
      const res = await fetch('/api/workspaces/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: wsName, description: wsDesc }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Could not update workspace.');
      notify({ tone: 'success', title: 'Workspace updated', description: 'Changes saved across your workspace.' });
      loadAll();
    } catch (err) {
      notify({ tone: 'error', title: 'Update failed', description: err instanceof Error ? err.message : 'Error' });
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setLatestInviteUrl(null);
    try {
      const res = await fetch('/api/workspaces/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to create invitation.');
      setLatestInviteUrl(json.inviteUrl || null);
      setInviteEmail('');
      notify({ tone: 'success', title: 'Invitation created', description: `Invitation link generated for ${inviteEmail}.` });
      loadAll();
    } catch (err) {
      notify({ tone: 'error', title: 'Invite failed', description: err instanceof Error ? err.message : 'Error' });
    } finally {
      setInviting(false);
    }
  };

  const handleRevokeInvite = async (invitationId: string) => {
    if (busyInviteId) return;
    setBusyInviteId(invitationId);
    try {
      const res = await fetch(`/api/workspaces/members?invitationId=${encodeURIComponent(invitationId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        notify({ tone: 'info', title: 'Invitation revoked' });
        loadAll();
      }
    } finally {
      setBusyInviteId(null);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (busyMemberId) return;
    setBusyMemberId(userId);
    try {
      const res = await fetch(`/api/workspaces/members?userId=${encodeURIComponent(userId)}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        notify({ tone: 'error', title: 'Failed', description: json?.error || 'Could not remove member' });
        return;
      }
      notify({ tone: 'info', title: 'Member removed' });
      loadAll();
    } finally {
      setBusyMemberId(null);
    }
  };

  const handleUpdateMemberRole = async (userId: string, nextRole: string) => {
    const res = await fetch('/api/workspaces/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: nextRole }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      notify({ tone: 'error', title: 'Role update failed', description: json?.error });
      return;
    }
    notify({ tone: 'success', title: 'Role updated' });
    loadAll();
  };

  const selectedMember = members.find((m) => m.user_id === selectedMemberId);

  const handleToggleAbac = async (permKey: WorkspacePermission, mode: 'allow' | 'deny') => {
    if (!selectedMember) return;
    setSavingAbac(true);
    try {
      const current = selectedMember.custom_permissions || {};
      const allow = new Set<WorkspacePermission>(current.allow || []);
      const deny = new Set<WorkspacePermission>(current.deny || []);

      if (mode === 'allow') {
        deny.delete(permKey);
        if (allow.has(permKey)) allow.delete(permKey);
        else allow.add(permKey);
      } else {
        allow.delete(permKey);
        if (deny.has(permKey)) deny.delete(permKey);
        else deny.add(permKey);
      }

      const res = await fetch('/api/workspaces/members', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedMember.user_id,
          customPermissions: { ...current, allow: Array.from(allow), deny: Array.from(deny) },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to update permissions.');
      notify({ tone: 'success', title: 'Custom permissions updated' });
      loadAll();
    } catch (err) {
      notify({ tone: 'error', title: 'Update failed', description: err instanceof Error ? err.message : 'Error' });
    } finally {
      setSavingAbac(false);
    }
  };

  const handleSaveBilling = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBilling(true);
    try {
      const res = await fetch('/api/workspaces/billing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billingDetails),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to save billing details.');
      notify({ tone: 'success', title: 'Billing details saved' });
    } catch (err) {
      notify({ tone: 'error', title: 'Billing error', description: err instanceof Error ? err.message : 'Error' });
    } finally {
      setSavingBilling(false);
    }
  };

  const handleUpgradePlan = async (planId: string, requestUpgrade = false) => {
    setUpgradingPlan(planId);
    setUpgradeNotice(null);
    try {
      const res = await fetch('/api/workspaces/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, interval: billingInterval, requestUpgrade }),
      });
      const json = await res.json();
      if (res.ok && json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
        return;
      }
      if (res.ok && json.mode === 'request') {
        setUpgradeNotice(json.message || 'Upgrade request submitted.');
        notify({ tone: 'success', title: 'Upgrade requested', description: json.message });
        return;
      }
      if (json.code === 'CHECKOUT_NOT_CONFIGURED' && !requestUpgrade) {
        // Automatically submit a logged upgrade request when online card checkout is not enabled yet
        const reqRes = await fetch('/api/workspaces/billing/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ planId, interval: billingInterval, requestUpgrade: true }),
        });
        const reqJson = await reqRes.json();
        if (reqRes.ok && reqJson.ok) {
          setUpgradeNotice(reqJson.message || 'Upgrade request submitted.');
          notify({ tone: 'success', title: 'Upgrade request sent', description: reqJson.message });
          return;
        }
      }
      throw new Error(json.error || 'Unable to start upgrade.');
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Upgrade error',
        description: err instanceof Error ? err.message : 'Unable to start upgrade.',
      });
    } finally {
      setUpgradingPlan(null);
    }
  };

  const handleTransferOwnership = async () => {
    if (!transferTarget || transferring) return;
    setTransferring(true);
    try {
      const res = await fetch('/api/workspaces/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'transfer_ownership', targetUserId: transferTarget }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        notify({ tone: 'error', title: 'Transfer failed', description: json.error });
        return;
      }
      notify({ tone: 'success', title: 'Ownership transferred' });
      loadAll();
    } finally {
      setTransferring(false);
    }
  };

  const handleRequestDeletion = async () => {
    if (requestingDelete) return;
    setRequestingDelete(true);
    try {
      const res = await fetch('/api/workspaces/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request_deletion', confirmName: deleteConfirmName }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        notify({ tone: 'error', title: 'Deletion request failed', description: json.error });
        return;
      }
      notify({ tone: 'warning', title: 'Workspace staged for deletion' });
      loadAll();
    } finally {
      setRequestingDelete(false);
    }
  };

  const tabs: Array<{ id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'domain', label: 'Domain', icon: Globe },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'permissions', label: 'Permissions (ABAC)', icon: KeyRound },
    { id: 'billing', label: 'Billing & Usage', icon: CreditCard },
    { id: 'activity', label: 'Activity Logs', icon: Activity },
  ];

  return (
    <AppShell
      title="Workspace Settings"
      subtitle="Administration, team collaboration, RBAC/ABAC policies, billing, and audit logs"
      workspaceName={String(workspace?.name || '')}
      activeDomain={String(workspace?.primary_root_domain || website?.domain || '')}
      domainVerified={Boolean(website?.verified)}
      contentWidth="wide"
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Sub-navigation */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* GENERAL TAB */}
          {tab === 'general' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveGeneral}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">General Information</h2>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                    Role: {role}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Workspace Name
                    </label>
                    <input
                      type="text"
                      disabled={!canRename}
                      value={wsName}
                      onChange={(e) => setWsName(e.target.value)}
                      maxLength={60}
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm disabled:opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Primary Root Domain
                    </label>
                    <input
                      type="text"
                      disabled
                      value={String(workspace?.primary_root_domain || 'Not connected')}
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm font-mono opacity-70"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    disabled={!canRename}
                    value={wsDesc}
                    onChange={(e) => setWsDesc(e.target.value)}
                    maxLength={400}
                    placeholder="Describe this workspace or brand operation..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm disabled:opacity-60"
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border-hairline)]">
                  <div>
                    <span className="text-[var(--text-muted)]">Workspace ID</span>
                    <div className="font-mono truncate mt-0.5">{String(workspace?.id || '')}</div>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Status</span>
                    <div className="capitalize font-medium mt-0.5">{String(workspace?.status || 'active')}</div>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Plan</span>
                    <div className="font-medium mt-0.5">
                      {String(subscription?.plan?.name || 'Free')} ({subscription?.status || 'active'})
                    </div>
                  </div>
                </div>

                {canRename && (
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingGeneral}
                      className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {savingGeneral && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Save Workspace Details
                    </button>
                  </div>
                )}
              </form>

              {isOwner && (
                <section className="rounded-2xl border border-rose-500/30 bg-[var(--bg-elevated)] p-6 space-y-5">
                  <div className="flex items-center gap-2 text-rose-500 text-sm font-semibold">
                    <Shield className="w-4 h-4" /> Owner Safeguards: Ownership Transfer &amp; Deletion
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold">Transfer Workspace Ownership</div>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Transferring ownership promotes an active member to Owner and demotes you to Admin.
                      </p>
                      <div className="flex gap-2">
                        <CustomSelect
                          value={transferTarget}
                          onChange={setTransferTarget}
                          placeholder="Select active member..."
                          options={members
                            .filter((m) => m.role !== 'owner')
                            .map((m) => {
                              const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
                              return { value: m.user_id, label: prof?.email || m.user_id };
                            })}
                        />
                        <button
                          type="button"
                          onClick={handleTransferOwnership}
                          disabled={!transferTarget || transferring}
                          className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          {transferring && <Loader2 className="w-3 h-3 animate-spin" />}
                          {transferring ? 'Transferring…' : 'Transfer'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-rose-500">Request Staged Deletion</div>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Type <span className="font-mono font-semibold">{wsName}</span> to stage this workspace for deletion.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={deleteConfirmName}
                          onChange={(e) => setDeleteConfirmName(e.target.value)}
                          placeholder={wsName}
                          className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleRequestDeletion}
                          disabled={deleteConfirmName !== wsName || requestingDelete}
                          className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          {requestingDelete && <Loader2 className="w-3 h-3 animate-spin" />}
                          {requestingDelete ? 'Staging…' : 'Stage Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* DOMAIN TAB */}
          {tab === 'domain' && (
            <div className="space-y-6">
              {website ? (
                <DomainVerificationCard
                  rootDomain={String(workspace?.primary_root_domain || website.domain || '')}
                  verificationToken={String(website.verification_token || '')}
                  verified={Boolean(website.verified)}
                  verificationMethod={website.verification_method as string | null}
                  verifiedAt={website.verified_at as string | null}
                  onVerified={loadAll}
                />
              ) : (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-xs text-[var(--text-muted)]">
                  No domain connected yet. Complete Step 1 of Onboarding to bind your primary root domain.
                </div>
              )}

              {verificationHistory.length > 0 && (
                <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                  <h3 className="text-sm font-semibold">Verification History</h3>
                  <div className="space-y-2 text-xs">
                    {verificationHistory.map((v) => (
                      <div key={String(v.id)} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-page)] border border-[var(--border-hairline)]">
                        <div>
                          <span className="font-mono font-semibold">{String(v.root_domain)}</span> · {String(v.method)}
                        </div>
                        <span className="capitalize">{String(v.status)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* TEAM TAB */}
          {tab === 'team' && (
            <div className="space-y-6">
              {canManageMembers ? (
                <form
                  onSubmit={handleInvite}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-emerald-500" /> Invite Team Member
                    </h2>
                    {entitlements.members && (
                      <span className="text-xs text-[var(--text-muted)] font-mono">
                        Seats: {entitlements.members.used}/{entitlements.members.limit}
                      </span>
                    )}
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="colleague@company.com"
                      className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm"
                    />
                    <CustomSelect
                      value={inviteRole}
                      onChange={setInviteRole}
                      options={[
                        ...(isOwner ? [{ value: 'admin', label: 'Admin' }] : []),
                        { value: 'editor', label: 'Editor' },
                        { value: 'viewer', label: 'Viewer' },
                      ]}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={inviting}
                      className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {inviting ? 'Creating Invite…' : 'Create Single-Use Invite'}
                    </button>
                  </div>
                  {latestInviteUrl && (
                    <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono truncate">{latestInviteUrl}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(latestInviteUrl);
                          notify({ tone: 'success', title: 'Invite URL copied' });
                        }}
                        className="p-1.5 rounded-lg hover:bg-[var(--bg-page)] cursor-pointer shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </form>
              ) : (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 text-xs text-[var(--text-muted)] flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Your role ({role}) cannot invite or manage members.
                </div>
              )}

              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
                <h3 className="text-sm font-semibold">Workspace Members ({members.length})</h3>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {members.map((m) => {
                    const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
                    return (
                      <div key={m.user_id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-medium">{prof?.full_name || prof?.email || m.user_id}</div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono">
                            {prof?.email} · Joined {new Date(m.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {m.role === 'owner' || !canManageMembers ? (
                            <span className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] font-mono capitalize">
                              {m.role}
                            </span>
                          ) : (
                            <>
                              <CustomSelect
                                value={m.role}
                                onChange={(val) => handleUpdateMemberRole(m.user_id, val)}
                                options={[
                                  ...(isOwner ? [{ value: 'admin', label: 'Admin' }] : []),
                                  { value: 'editor', label: 'Editor' },
                                  { value: 'viewer', label: 'Viewer' },
                                ]}
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(m.user_id)}
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                aria-label="Remove member"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {invitations.length > 0 && (
                <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                  <h3 className="text-sm font-semibold">Invitations ({invitations.length})</h3>
                  <div className="divide-y divide-[var(--border-hairline)] text-xs">
                    {invitations.map((inv) => (
                      <div key={inv.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-medium">{inv.email}</span> ·{' '}
                          <span className="capitalize">{inv.role}</span> ·{' '}
                          <span className="text-[var(--text-muted)] capitalize">{inv.status}</span>
                        </div>
                        {inv.status === 'pending' && canManageMembers && (
                          <button
                            type="button"
                            onClick={() => handleRevokeInvite(inv.id)}
                            className="text-rose-500 hover:underline cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ABAC PERMISSIONS TAB */}
          {tab === 'permissions' && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">RBAC + ABAC Custom Permission Matrix</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Configure per-member allow/deny overrides. Owner safeguard permissions cannot be delegated.
                  </p>
                </div>
                {members.filter((m) => m.role !== 'owner').length > 0 && (
                  <div className="w-64">
                    <CustomSelect
                      value={selectedMemberId}
                      onChange={setSelectedMemberId}
                      placeholder="Select member..."
                      options={members
                        .filter((m) => m.role !== 'owner')
                        .map((m) => {
                          const prof = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
                          return { value: m.user_id, label: `${prof?.email || m.user_id} (${m.role})` };
                        })}
                    />
                  </div>
                )}
              </div>

              {!selectedMember ? (
                <div className="p-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs text-[var(--text-muted)]">
                  Invite an Admin, Editor, or Viewer in the Team tab to configure member-level ABAC overrides.
                </div>
              ) : (
                <div className="space-y-2">
                  {CONFIGURABLE_PERMISSIONS.map((perm) => {
                    const effective = evaluateWorkspacePolicy({
                      role: selectedMember.role,
                      membershipStatus: selectedMember.status || 'active',
                      customPermissions: selectedMember.custom_permissions,
                      permission: perm.key,
                    });
                    const isAllowedOverride = selectedMember.custom_permissions?.allow?.includes(perm.key);
                    const isDeniedOverride = selectedMember.custom_permissions?.deny?.includes(perm.key);

                    return (
                      <div
                        key={perm.key}
                        className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold flex items-center gap-2">
                            <span>{perm.label}</span>
                            <span className="text-[10px] font-mono text-[var(--text-muted)]">{perm.area}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">{perm.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono text-[11px] ${
                              effective.allowed ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                            }`}
                          >
                            {effective.allowed ? 'Effective: Allow' : 'Effective: Deny'}
                          </span>
                          {canManageAbac && !perm.ownerOnly && (
                            <>
                              <button
                                type="button"
                                disabled={savingAbac}
                                onClick={() => handleToggleAbac(perm.key, 'allow')}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                                  isAllowedOverride
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500 font-semibold'
                                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                                }`}
                              >
                                <Check className="w-3 h-3 inline mr-0.5" /> Allow
                              </button>
                              <button
                                type="button"
                                disabled={savingAbac}
                                onClick={() => handleToggleAbac(perm.key, 'deny')}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer ${
                                  isDeniedOverride
                                    ? 'border-rose-500 bg-rose-500/15 text-rose-500 font-semibold'
                                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                                }`}
                              >
                                Deny
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* BILLING & USAGE TAB */}
          {tab === 'billing' && (
            <div className="space-y-6">
              {!canViewBilling ? (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 text-xs text-[var(--text-muted)] flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Billing access is restricted to the workspace Owner or authorized members.
                </div>
              ) : (
                <>
                  <section className="grid sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Workspaces', data: entitlements.workspaces },
                      { label: 'Team Seats', data: entitlements.members },
                      { label: 'Monthly AI Requests', data: entitlements.aiRequests },
                    ].map((item) => {
                      const used = item.data?.used ?? 0;
                      const limit = item.data?.limit ?? 1;
                      const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
                      return (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[var(--text-secondary)]">{item.label}</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {used} / {limit}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[var(--bg-page)] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 90 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </section>

                  {/* Plans & Upgrade */}
                  <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold">Plans &amp; Upgrade</h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          Current plan:{' '}
                          <span className="font-semibold text-[var(--text-primary)]">
                            {DEFAULT_PLAN_CATALOG[currentPlanId]?.name || 'Free'}
                          </span>
                        </p>
                      </div>
                      <div className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setBillingInterval('monthly')}
                          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            billingInterval === 'monthly'
                              ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          Monthly
                        </button>
                        <button
                          type="button"
                          onClick={() => setBillingInterval('annual')}
                          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            billingInterval === 'annual'
                              ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          Annual (Save 20%)
                        </button>
                      </div>
                    </div>

                    {upgradeNotice && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-500">
                        {upgradeNotice}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        { id: 'starter', monthly: 149, annual: 119, highlight: false },
                        { id: 'growth', monthly: 490, annual: 390, highlight: true },
                        { id: 'pro', monthly: 990, annual: 790, highlight: false },
                        { id: 'agency', monthly: null, annual: null, highlight: false },
                      ].map((tier) => {
                        const def = DEFAULT_PLAN_CATALOG[tier.id];
                        const isCurrent = currentPlanId === tier.id;
                        const price = billingInterval === 'annual' ? tier.annual : tier.monthly;
                        const busy = upgradingPlan === tier.id;
                        return (
                          <div
                            key={tier.id}
                            className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                              tier.highlight
                                ? 'border-[var(--border-strong)] bg-[var(--bg-page)]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/60'
                            }`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold">{def.name}</span>
                                {isCurrent && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                                    Current
                                  </span>
                                )}
                              </div>
                              <div className="text-xl font-bold tabular-nums">
                                {price !== null ? (
                                  <>
                                    ${price}
                                    <span className="text-xs font-normal text-[var(--text-muted)]">/mo</span>
                                  </>
                                ) : (
                                  <span className="text-base font-semibold">Custom</span>
                                )}
                              </div>
                              <ul className="space-y-1.5 text-[11px] text-[var(--text-secondary)]">
                                <li className="flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                  {def.maxWorkspaces} workspaces
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                  {def.maxMembers} team seats
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                  {def.maxPagesPerAudit} pages / audit
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                  {def.maxAiRequestsMonth.toLocaleString()} AI requests / mo
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                  {def.mcpEnabled ? 'MCP API access' : 'Standard tools'}
                                </li>
                              </ul>
                            </div>

                            {isOwner ? (
                              <button
                                type="button"
                                disabled={isCurrent || upgradingPlan !== null}
                                onClick={() => handleUpgradePlan(tier.id)}
                                className="w-full py-2 px-3 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-45 transition-opacity inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                {busy ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing…
                                  </>
                                ) : isCurrent ? (
                                  'Active Plan'
                                ) : price === null ? (
                                  'Request Enterprise'
                                ) : (
                                  `Upgrade to ${def.name}`
                                )}
                              </button>
                            ) : (
                              <div className="text-[11px] text-[var(--text-muted)] text-center py-1">
                                Owner required to upgrade
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <form
                    onSubmit={handleSaveBilling}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4"
                  >
                    <h3 className="text-sm font-semibold">Billing Contact &amp; Tax Details</h3>
                    <div className="grid sm:grid-cols-2 gap-4 text-xs">
                      <input
                        type="email"
                        value={billingDetails.billing_email}
                        onChange={(e) => setBillingDetails((p) => ({ ...p, billing_email: e.target.value }))}
                        placeholder="Billing email"
                        className="px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                      />
                      <input
                        type="text"
                        value={billingDetails.company_name}
                        onChange={(e) => setBillingDetails((p) => ({ ...p, company_name: e.target.value }))}
                        placeholder="Legal company name"
                        className="px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                      />
                      <input
                        type="text"
                        value={billingDetails.tax_id}
                        onChange={(e) => setBillingDetails((p) => ({ ...p, tax_id: e.target.value }))}
                        placeholder="VAT / Tax ID (optional)"
                        className="px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                      />
                      <CustomSelect
                        value={billingDetails.country}
                        onChange={(val) => setBillingDetails((p) => ({ ...p, country: val }))}
                        options={getCountryOptions()}
                        placeholder="Select billing country…"
                        searchPlaceholder="Search country…"
                      />
                    </div>
                    {isOwner && (
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={savingBilling}
                          className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer"
                        >
                          {savingBilling ? 'Saving…' : 'Save Billing Details'}
                        </button>
                      </div>
                    )}
                  </form>

                  <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                    <h3 className="text-sm font-semibold">Invoices ({invoices.length})</h3>
                    {invoices.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">No invoices issued yet.</p>
                    ) : (
                      <div className="divide-y divide-[var(--border-hairline)] text-xs">
                        {invoices.map((inv) => (
                          <div key={String(inv.id)} className="py-2.5 flex items-center justify-between">
                            <span className="font-mono">
                              {(Number(inv.amount_cents || 0) / 100).toFixed(2)} {String(inv.currency || 'USD')}
                            </span>
                            <span className="capitalize">{String(inv.status)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {/* ACTIVITY LOGS TAB */}
          {tab === 'activity' && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Workspace Activity &amp; Audit History</h2>
                <input
                  type="text"
                  value={activityFilter}
                  onChange={(e) => setActivityFilter(e.target.value)}
                  placeholder="Filter events..."
                  className="px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                />
              </div>
              {activityLogs.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No activity events recorded yet.</p>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)] text-xs">
                  {activityLogs
                    .filter((ev) => {
                      const q = activityFilter.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        String(ev.event_type || '').toLowerCase().includes(q) ||
                        String(ev.summary || '').toLowerCase().includes(q)
                      );
                    })
                    .map((ev) => (
                      <div key={String(ev.id)} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-hairline)] mr-2">
                            {String(ev.event_type)}
                          </span>
                          <span>{String(ev.summary)}</span>
                        </div>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {new Date(String(ev.created_at)).toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
