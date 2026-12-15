'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  History,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CustomCheckbox, CustomSelect } from '@/components/ui/FormControls';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { useToast } from '@/components/feedback/ToastProvider';
import { readNdjsonStream } from '@/lib/streaming/readNdjsonStream';
import type { AgentEvidenceItem, AgentStructuredOutput } from '@/lib/agents/types';

type TabId = 'assistant' | 'tasks' | 'approvals' | 'automations' | 'memory' | 'settings';

const QUICK_OBJECTIVES = [
  { label: 'Audit homepage SEO & metadata', agent: 'seo_strategy', objective: 'Improve the SEO, metadata, and headings of my homepage.' },
  { label: 'Check for broken links', agent: 'technical_seo', objective: 'Check whether my website has broken links, robots.txt, or sitemap issues.' },
  { label: 'Analyze AEO & GEO readiness', agent: 'aeo', objective: 'Analyze my answer-engine (AEO) and AI-search (GEO) readiness and FAQ gaps.' },
  { label: 'Internal OverlaySEO self-audit', agent: 'internal_overlayseo', objective: 'Audit public OverlaySEO routes for metadata, schema, robots.txt, and sitemap health.' },
];

export default function DashboardAgentsPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>('assistant');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);

  // Run form
  const [objective, setObjective] = useState('');
  const [agentType, setAgentType] = useState('orchestrator');
  const [targetUrl, setTargetUrl] = useState('');
  const [running, setRunning] = useState(false);
  const [liveProgress, setLiveProgress] = useState('');
  const [latestRun, setLatestRun] = useState<{
    taskId: string;
    agentName: string;
    status: string;
    durationMs: number;
    provider: string;
    model: string;
    result: AgentStructuredOutput;
    evidence: AgentEvidenceItem[];
    createdApprovalId?: string | null;
  } | null>(null);

  // Automations
  const [newAutoName, setNewAutoName] = useState('Weekly SEO & Broken Link Check');
  const [newAutoCat, setNewAutoCat] = useState('audit');
  const [savingSettings, setSavingSettings] = useState(false);

  // Config
  const [autonomyLevel, setAutonomyLevel] = useState('2');
  const [agentEnabled, setAgentEnabled] = useState(true);
  const [preferredProvider, setPreferredProvider] = useState('openai');
  const [monthlyTokenCap, setMonthlyTokenCap] = useState(500000);

  const loadWorkspaceAgents = useCallback(async () => {
    try {
      const res = await fetch('/api/agents');
      if (res.status === 401) {
        router.replace('/login?next=/dashboard/agents');
        return;
      }
      const json = await res.json();
      if (json?.ok) {
        setData(json);
        if (json.config) {
          setAutonomyLevel(String(json.config.autonomy_level || 2));
          setAgentEnabled(Boolean(json.config.enabled ?? true));
          setPreferredProvider(String(json.config.preferred_provider || 'openai'));
          setMonthlyTokenCap(Number(json.config.monthly_token_cap || 500000));
        }
        if (json.workspace?.website?.root_url && !targetUrl) {
          setTargetUrl(String(json.workspace.website.root_url));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router, targetUrl]);

  useEffect(() => {
    loadWorkspaceAgents();
  }, [loadWorkspaceAgents]);

  const handleRunAgent = async (e?: React.FormEvent, overrideObjective?: string, overrideAgent?: string) => {
    e?.preventDefault();
    const finalObjective = (overrideObjective ?? objective).trim();
    const finalAgent = overrideAgent ?? agentType;
    if (!finalObjective || running) return;

    setRunning(true);
    setLiveProgress('Initializing agent orchestrator…');
    try {
      const res = await fetch('/api/agents/run?stream=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/x-ndjson' },
        body: JSON.stringify({
          objective: finalObjective,
          agentType: finalAgent,
          targetUrl: targetUrl.trim() || undefined,
        }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const out = await readNdjsonStream<any>(res, (msg) => setLiveProgress(msg));
      if (!out.ok) throw new Error(out.error || 'Agent execution failed.');

      setLatestRun(out);
      notify({
        tone: 'success',
        title: `${out.agentName} finished`,
        description: `Status: ${out.status.replace('_', ' ')} (${out.durationMs} ms)`,
      });
      await loadWorkspaceAgents();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Agent run failed',
        description: err instanceof Error ? err.message : 'Unable to run agent.',
      });
    } finally {
      setRunning(false);
      setLiveProgress('');
    }
  };

  const handleApprovalDecision = async (approvalId: string, decision: 'approve' | 'reject' | 'revert') => {
    try {
      const res = await fetch('/api/agents/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvalId, decision }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Decision failed.');
      notify({ tone: 'success', title: `Proposal ${json.status}` });
      loadWorkspaceAgents();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Approval error',
        description: err instanceof Error ? err.message : 'Failed to update approval.',
      });
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/agents/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: agentEnabled,
          autonomy_level: Number(autonomyLevel),
          preferred_provider: preferredProvider,
          monthly_token_cap: monthlyTokenCap,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to save settings.');
      notify({ tone: 'success', title: 'Agent settings saved' });
      loadWorkspaceAgents();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Settings error',
        description: err instanceof Error ? err.message : 'Failed to save settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCreateAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/agents/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', name: newAutoName, category: newAutoCat }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Unable to create automation.');
      notify({ tone: 'success', title: 'Automation scheduled' });
      loadWorkspaceAgents();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Automation error',
        description: err instanceof Error ? err.message : 'Failed to create automation.',
      });
    }
  };

  const handleToggleAutomation = async (id: string, enabled: boolean) => {
    await fetch('/api/agents/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id, enabled }),
    });
    loadWorkspaceAgents();
  };

  const handleDeleteAutomation = async (id: string) => {
    await fetch('/api/agents/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    });
    loadWorkspaceAgents();
  };

  const metrics = data?.metrics || {
    activeTasks: 0,
    completedTasks: 0,
    pendingApprovals: 0,
    failedTasks: 0,
    successRate: 100,
    avgDurationMs: 0,
    totalCostUsd: 0,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const agents = (data?.agents || []) as Array<{ id: string; name: string; role: string }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tasks = (data?.tasks || []) as Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const approvals = (data?.approvals || []) as Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toolCalls = (data?.toolCalls || []) as Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const memory = (data?.memory || []) as Array<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const automations = (data?.automations || []) as Array<any>;

  return (
    <AppShell
      title="AI Agents"
      subtitle="Goal-driven SEO, Technical, AEO, GEO & Internal OverlaySEO intelligence with verified execution"
      activeDomain={data?.workspace?.website?.root_domain || undefined}
      domainVerified={data?.workspace?.website?.verified}
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Metrics Strip */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Completed Tasks', value: metrics.completedTasks, sub: `${metrics.successRate}% success` },
              { label: 'Pending Approvals', value: metrics.pendingApprovals, sub: 'Awaiting your review' },
              { label: 'Avg Duration', value: `${(metrics.avgDurationMs / 1000).toFixed(1)}s`, sub: `${toolCalls.length} tool calls` },
              { label: 'Autonomy Level', value: `L${autonomyLevel}`, sub: `$${Number(metrics.totalCostUsd || 0).toFixed(4)} est. cost` },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
              >
                <div className="text-[11px] text-[var(--text-muted)]">{card.label}</div>
                <div className="text-xl font-bold tabular-nums mt-1">{card.value}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{card.sub}</div>
              </div>
            ))}
          </section>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-3">
            {[
              { id: 'assistant' as TabId, label: 'AI Assistant', icon: Sparkles },
              { id: 'tasks' as TabId, label: `Tasks & Tools (${tasks.length})`, icon: Activity },
              { id: 'approvals' as TabId, label: `Plans & Approvals (${metrics.pendingApprovals})`, icon: ShieldCheck },
              { id: 'automations' as TabId, label: `Automations (${automations.length})`, icon: Clock },
              { id: 'memory' as TabId, label: `Memory (${memory.length})`, icon: History },
              { id: 'settings' as TabId, label: 'Agent Settings', icon: Sliders },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* ASSISTANT & OVERVIEW TAB */}
          {tab === 'assistant' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => handleRunAgent(e)}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-[var(--text-primary)]" />
                    <h2 className="text-sm font-semibold">Assign an Objective</h2>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Bounded tools · Workspace isolated · Verification required
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Specialist Agent</label>
                    <CustomSelect
                      value={agentType}
                      onChange={setAgentType}
                      options={agents.map((a) => ({ value: a.id, label: a.name, hint: a.role }))}
                      placeholder="Select specialist…"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Target URL (optional)</label>
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder={data?.workspace?.website?.root_url || 'https://yourdomain.com/pricing'}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">What should the agent analyze or improve?</label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder="e.g. Improve the SEO of my pricing page, or check whether my website has broken links…"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-sm resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {QUICK_OBJECTIVES.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      disabled={running}
                      onClick={() => {
                        setObjective(q.objective);
                        setAgentType(q.agent);
                        handleRunAgent(undefined, q.objective, q.agent);
                      }}
                      className="text-[11px] px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                {running && liveProgress && (
                  <div>
                    <LiveStatusPill message={liveProgress} />
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={running || !objective.trim()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    {running ? 'Running Agent…' : 'Run Agent'}
                  </button>
                </div>
              </form>

              {latestRun && (
                <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                    <div>
                      <div className="text-xs font-semibold">{latestRun.agentName}</div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{latestRun.result.summary}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                      <span className="px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-hairline)]">
                        {latestRun.provider} · {latestRun.model}
                      </span>
                      <span>{latestRun.durationMs}ms</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-xs">
                    {[
                      { title: 'What I found', items: latestRun.result.whatIFound },
                      { title: 'Why it matters', items: latestRun.result.whyItMatters },
                      { title: 'What I recommend', items: latestRun.result.whatIRecommend },
                      { title: 'What needs your approval', items: latestRun.result.whatNeedsApproval },
                      { title: 'What I completed', items: latestRun.result.whatICompleted },
                      { title: 'How I verified it', items: latestRun.result.howIVerifiedIt },
                    ].map((block) => (
                      <div key={block.title} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-2">
                        <div className="font-semibold text-[var(--text-primary)]">{block.title}</div>
                        <ul className="space-y-1.5 text-[var(--text-secondary)] list-disc pl-4">
                          {(block.items || []).map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {latestRun.evidence.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold">Verified Evidence &amp; Sources</div>
                      <div className="space-y-2">
                        {latestRun.evidence.map((ev, idx) => (
                          <div key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs">
                            <div className="min-w-0">
                              <div className="font-medium truncate">{ev.label}</div>
                              <div className="text-[11px] text-[var(--text-secondary)]">{ev.detail}</div>
                            </div>
                            <a
                              href={ev.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                            >
                              Source <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {/* TASKS & TOOL CALLS TAB */}
          {tab === 'tasks' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                <h3 className="text-sm font-semibold">Agent Task History</h3>
                {tasks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No agent tasks run yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {tasks.map((t) => (
                      <div key={t.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{t.agent_type}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border border-[var(--border-hairline)]">
                              {t.status}
                            </span>
                          </div>
                          <div className="text-[var(--text-secondary)] truncate max-w-xl">{t.objective}</div>
                        </div>
                        <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-3">
                          <span>{t.duration_ms || 0}ms</span>
                          <span>{new Date(t.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4" />
                  <h3 className="text-sm font-semibold">Recent Tool Calls ({toolCalls.length})</h3>
                </div>
                <div className="space-y-2">
                  {toolCalls.slice(0, 15).map((tc) => (
                    <div key={tc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-2 text-xs">
                      <span className="font-mono font-medium">{tc.tool_name}</span>
                      <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--text-muted)]">
                        <span className={tc.status === 'ok' ? 'text-emerald-500' : 'text-rose-500'}>{tc.status}</span>
                        <span>{tc.duration_ms}ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* PLANS & APPROVALS TAB */}
          {tab === 'approvals' && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h3 className="text-sm font-semibold">Bound Change Proposals &amp; Approvals</h3>
              {approvals.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No optimization proposals awaiting approval.</p>
              ) : (
                <div className="space-y-3">
                  {approvals.map((ap) => (
                    <div key={ap.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold">{ap.action_type} · {ap.target_url}</div>
                          <div className="text-[var(--text-secondary)] mt-0.5">{ap.reason}</div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono border border-[var(--border-hairline)] uppercase">
                          {ap.status} · risk: {ap.risk_level}
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 font-mono text-[11px]">
                        <div className="rounded-lg border border-[var(--border-hairline)] p-2.5 bg-[var(--bg-elevated)]">
                          <div className="text-[10px] uppercase text-[var(--text-muted)] mb-1">Before</div>
                          <pre className="whitespace-pre-wrap break-all">{JSON.stringify(ap.before_snapshot, null, 2)}</pre>
                        </div>
                        <div className="rounded-lg border border-emerald-500/30 p-2.5 bg-emerald-500/5">
                          <div className="text-[10px] uppercase text-emerald-500 mb-1">Proposed</div>
                          <pre className="whitespace-pre-wrap break-all">{JSON.stringify(ap.after_proposal, null, 2)}</pre>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] font-mono text-[var(--text-muted)] truncate max-w-xs">
                          hash: {String(ap.proposal_hash).slice(0, 16)}…
                        </span>
                        <div className="flex items-center gap-2">
                          {ap.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleApprovalDecision(ap.id, 'reject')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApprovalDecision(ap.id, 'approve')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Save Draft
                              </button>
                            </>
                          )}
                          {ap.status === 'executed' && (
                            <button
                              type="button"
                              onClick={() => handleApprovalDecision(ap.id, 'revert')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-strong)] cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Revert Draft
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* AUTOMATIONS TAB */}
          {tab === 'automations' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateAutomation}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4"
              >
                <h3 className="text-sm font-semibold">Create Bounded Automation</h3>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <input
                    value={newAutoName}
                    onChange={(e) => setNewAutoName(e.target.value)}
                    placeholder="Automation name"
                    className="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                  />
                  <CustomSelect
                    value={newAutoCat}
                    onChange={setNewAutoCat}
                    options={[
                      { value: 'audit', label: 'Scheduled SEO Audit' },
                      { value: 'technical_monitor', label: 'Technical Monitor' },
                      { value: 'broken_links', label: 'Broken Link Monitor' },
                      { value: 'sitemap_monitor', label: 'Sitemap Monitor' },
                      { value: 'ai_readiness', label: 'AI Readiness Check' },
                      { value: 'weekly_report', label: 'Weekly Report' },
                    ]}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Schedule
                  </button>
                </div>
              </form>

              <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
                <h3 className="text-sm font-semibold">Configured Automations</h3>
                {automations.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No automations configured yet.</p>
                ) : (
                  <div className="space-y-2">
                    {automations.map((au) => (
                      <div key={au.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-3 text-xs">
                        <div>
                          <div className="font-semibold">{au.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono">{au.category} · {au.cron_expression}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleAutomation(au.id, !au.enabled)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] cursor-pointer"
                          >
                            {au.enabled ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            {au.enabled ? 'Pause' : 'Resume'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAutomation(au.id)}
                            className="p-1.5 rounded-lg border border-[var(--border-hairline)] text-rose-500 cursor-pointer"
                            aria-label="Delete automation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* MEMORY TAB */}
          {tab === 'memory' && (
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                <h3 className="text-sm font-semibold">Workspace Agent Memory ({memory.length})</h3>
              </div>
              {memory.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Agent memory populates as verified facts and feedback are recorded.</p>
              ) : (
                <div className="space-y-2.5">
                  {memory.map((m) => (
                    <div key={m.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{m.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                          {m.memory_type}
                        </span>
                      </div>
                      <p className="text-[var(--text-secondary)]">{m.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <form
              onSubmit={handleSaveConfig}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5 text-xs"
            >
              <h3 className="text-sm font-semibold">Workspace Agent Governance</h3>

              <CustomCheckbox
                checked={agentEnabled}
                onChange={setAgentEnabled}
                label="Enable AI Agents for this workspace"
                description="Allow authorized members to run SEO, Technical, AEO, and GEO agent tasks."
              />

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">Autonomy Level</label>
                  <CustomSelect
                    value={autonomyLevel}
                    onChange={setAutonomyLevel}
                    options={[
                      { value: '1', label: 'Level 1 — Observe', hint: 'Read-only analysis & reports' },
                      { value: '2', label: 'Level 2 — Recommend', hint: 'Create approval-bound drafts' },
                      { value: '3', label: 'Level 3 — Execute Approved', hint: 'Apply explicitly approved drafts' },
                      { value: '4', label: 'Level 4 — Bounded Auto', hint: 'Scheduled low-risk monitors only' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">Preferred AI Provider</label>
                  <CustomSelect
                    value={preferredProvider}
                    onChange={setPreferredProvider}
                    options={[
                      { value: 'openai', label: 'OpenAI' },
                      { value: 'anthropic', label: 'Anthropic Claude' },
                      { value: 'google', label: 'Google Gemini' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block font-medium text-[var(--text-secondary)] mb-1">Monthly Token Cap</label>
                  <input
                    type="number"
                    min={10000}
                    max={10000000}
                    value={monthlyTokenCap}
                    onChange={(e) => setMonthlyTokenCap(Number(e.target.value) || 500000)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingSettings ? 'Saving…' : 'Save Agent Settings'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </AppShell>
  );
}
