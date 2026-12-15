'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Bot, CheckCircle2, Copy, Key, Loader2, Plug, Shield,
  Terminal, XCircle, Trash2
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CustomSelect } from '@/components/ui/FormControls';
import { AIProviderId, DEFAULT_MODELS } from '@/lib/ai/providers';
import { loadAIConfig, saveAIConfig, clearAIConfig } from '@/lib/ai/clientStorage';
import { useToast } from '@/components/feedback/ToastProvider';

const PROVIDER_OPTIONS: { id: AIProviderId; name: string; models: string[] }[] = [
  { id: 'anthropic', name: 'Anthropic Claude', models: ['claude-sonnet-4-20250514', 'claude-3-5-haiku-20241022'] },
  { id: 'openai', name: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o'] },
  { id: 'google', name: 'Google Gemini', models: ['gemini-2.5-flash', 'gemini-2.5-pro'] },
];

export default function SettingsPage() {
  const { notify } = useToast();
  const [provider, setProvider] = useState<AIProviderId>('anthropic');
  const [model, setModel] = useState(DEFAULT_MODELS.anthropic);
  const [apiKey, setApiKey] = useState('');
  const [testingAI, setTestingAI] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const [mcpOrigin, setMcpOrigin] = useState('https://overlayseo.affynk.com');
  const [mcpTab, setMcpTab] = useState<'claude' | 'chatgpt' | 'gemini'>('claude');
  const [testingMcp, setTestingMcp] = useState(false);

  const [mcpTokens, setMcpTokens] = useState<Array<{ id: string; name: string; created_at: string }>>([]);
  const [newTokenName, setNewTokenName] = useState('');
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [creatingToken, setCreatingToken] = useState(false);

  useEffect(() => {
    fetch('/api/mcp/tokens')
      .then((r) => r.json())
      .then((d) => { if (d.ok && Array.isArray(d.tokens)) setMcpTokens(d.tokens); })
      .catch(() => {});
  }, []);

  const handleCreateMcpToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingToken(true);
    try {
      const res = await fetch('/api/mcp/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTokenName || 'MCP Client Token' }),
      });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || 'Could not create token');
      setCreatedToken(d.token);
      setMcpTokens((prev) => [d.record, ...prev]);
      setNewTokenName('');
      notify({ tone: 'success', title: 'MCP token created', description: 'Copy it now — it is only shown once.' });
    } catch (err) {
      notify({ tone: 'error', title: 'Token creation failed', description: err instanceof Error ? err.message : 'Error' });
    } finally {
      setCreatingToken(false);
    }
  };

  const handleRevokeMcpToken = async (id: string) => {
    try {
      const res = await fetch('/api/mcp/tokens', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Revoke failed');
      setMcpTokens((prev) => prev.filter((t) => t.id !== id));
      notify({ tone: 'success', title: 'MCP token revoked' });
    } catch {
      notify({ tone: 'error', title: 'Failed to revoke token' });
    }
  };
  const [mcpStatus, setMcpStatus] = useState<{ ok: boolean; message: string; tools?: string[] } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = loadAIConfig();
    setProvider(saved.provider);
    setModel(saved.model);
    setApiKey(saved.apiKey);
    if (typeof window !== 'undefined') {
      setMcpOrigin(window.location.origin);
    }
  }, []);

  const handleProviderChange = (next: AIProviderId) => {
    setProvider(next);
    const nextModel = DEFAULT_MODELS[next];
    setModel(nextModel);
    setAiStatus(null);
    saveAIConfig({ provider: next, model: nextModel, apiKey });
  };

  const handleSaveAndTestAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingAI(true);
    setAiStatus(null);
    saveAIConfig({ provider, model, apiKey });

    try {
      const res = await fetch('/api/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, model, apiKey }),
      });
      const data = await res.json();
      if (data.ok) {
        saveAIConfig({ provider, model, apiKey, verifiedAt: new Date().toISOString() });
        setAiStatus({
          ok: true,
          message: `Connected to ${data.provider} (${data.model}) in ${data.durationMs}ms.`,
        });
      } else {
        setAiStatus({ ok: false, message: data.error || 'Connection failed.' });
      }
    } catch (err: any) {
      setAiStatus({ ok: false, message: err?.message || 'Network error while testing provider.' });
    } finally {
      setTestingAI(false);
    }
  };

  const handleClearKey = () => {
    clearAIConfig();
    setApiKey('');
    setAiStatus(null);
  };

  const handleTestMcp = async () => {
    setTestingMcp(true);
    setMcpStatus(null);
    try {
      const initRes = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }),
      });
      const initData = await initRes.json();
      if (!initRes.ok || initData.error) {
        throw new Error(initData?.error?.message || `HTTP ${initRes.status}`);
      }

      const listRes = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
      });
      const listData = await listRes.json();
      const tools = (listData?.result?.tools || []).map((t: any) => t.name);

      setMcpStatus({
        ok: true,
        message: `MCP handshake succeeded (${initData.result.serverInfo.name} v${initData.result.serverInfo.version}) — ${tools.length} tools ready.`,
        tools,
      });
    } catch (err: any) {
      setMcpStatus({ ok: false, message: err?.message || 'MCP handshake failed.' });
    } finally {
      setTestingMcp(false);
    }
  };

  const mcpEndpoint = `${mcpOrigin}/api/mcp`;

  const clientSnippets: Record<'claude' | 'chatgpt' | 'gemini', { title: string; note: string; code: string }> = {
    claude: {
      title: 'Claude Desktop / Claude Code (MCP)',
      note: 'Add this Streamable HTTP MCP server to Claude Code (~/.claude.json) or Claude Desktop MCP settings. Include Authorization header if OVERLAYSEO_MCP_TOKEN is set.',
      code: JSON.stringify(
        {
          mcpServers: {
            overlayseo: {
              type: 'http',
              url: mcpEndpoint,
              headers: {
                Authorization: 'Bearer YOUR_OVERLAYSEO_MCP_TOKEN',
              },
            },
          },
        },
        null,
        2
      ),
    },
    chatgpt: {
      title: 'ChatGPT (MCP Connector / Developer Mode)',
      note: 'In ChatGPT Settings → Connectors / Developer Mode, register a custom MCP server using the Streamable HTTP endpoint below and Bearer authentication.',
      code: `Endpoint URL: ${mcpEndpoint}\nTransport: Streamable HTTP (JSON-RPC 2.0)\nAuth: Bearer YOUR_OVERLAYSEO_MCP_TOKEN`,
    },
    gemini: {
      title: 'Gemini CLI (MCP Settings)',
      note: 'Add OverlaySEO to ~/.gemini/settings.json under mcpServers so Gemini can invoke run_website_audit, get_aeo_analysis, and get_geo_analysis.',
      code: JSON.stringify(
        {
          mcpServers: {
            overlayseo: {
              httpUrl: mcpEndpoint,
              headers: {
                Authorization: 'Bearer YOUR_OVERLAYSEO_MCP_TOKEN',
              },
            },
          },
        },
        null,
        2
      ),
    },
  };

  const copyEndpoint = () => {
    navigator.clipboard.writeText(mcpEndpoint);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AppShell
      title="AI Providers & MCP Server"
      subtitle="Configure your AI models, API keys, and revocable MCP workspace tokens"
    >
      <div className="space-y-10">
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-500">
            Settings · Integrations
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            AI Providers &amp; MCP Server
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Connect your own Anthropic Claude, OpenAI, or Google Gemini API key for AI website analysis, or connect external AI assistants to OverlaySEO via Model Context Protocol (MCP).
          </p>
        </div>

        {/* ── Section 1: AI Provider Configuration ─────────────────────────── */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Bot className="w-4 h-4" /> AI Provider Configuration
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Keys entered here stay in your browser session storage and are sent only to OverlaySEO&apos;s server API routes when you run AI analysis. Server environment keys are also supported.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveAndTestAI} className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-3">
              {PROVIDER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleProviderChange(opt.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    provider === opt.id
                      ? 'border-[var(--border-strong)] bg-[var(--bg-page)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-page)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono mt-1">{opt.models[0]}</div>
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)] block">Model</label>
                <CustomSelect
                  value={model}
                  onChange={setModel}
                  options={(PROVIDER_OPTIONS.find((p) => p.id === provider)?.models || []).map((m) => ({
                    value: m,
                    label: m,
                  }))}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)] block">
                  API Key <span className="text-[var(--text-muted)]">(optional if configured on server)</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)]">
                  <Key className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-... or AIza..."
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>
              </div>
            </div>

            {aiStatus && (
              <div
                className="flex items-center gap-2 p-3 rounded-xl border text-xs font-medium"
                style={{
                  color: aiStatus.ok ? 'var(--status-success)' : 'var(--status-error)',
                  background: aiStatus.ok ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
                  borderColor: aiStatus.ok ? 'var(--status-success-border)' : 'var(--status-error-border)',
                }}
              >
                {aiStatus.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{aiStatus.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={testingAI}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {testingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plug className="w-3.5 h-3.5" />}
                Save &amp; Test Connection
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Session Key
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ── Section 2: MCP Server Integrations ───────────────────────────── */}
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Terminal className="w-4 h-4" /> AI Assistants (MCP Server)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Connect Claude, ChatGPT, or Gemini directly to OverlaySEO&apos;s live audit tools, resources, and prompts over Streamable HTTP JSON-RPC 2.0.
              </p>
            </div>
            <button
              type="button"
              onClick={handleTestMcp}
              disabled={testingMcp}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {testingMcp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
              Test MCP Handshake
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)]">MCP Endpoint</div>
              <code className="text-xs font-mono text-[var(--text-primary)] break-all">{mcpEndpoint}</code>
            </div>
            <button
              type="button"
              onClick={copyEndpoint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-medium hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {mcpStatus && (
            <div
              className="p-3.5 rounded-xl border space-y-2 text-xs"
              style={{
                color: mcpStatus.ok ? 'var(--status-success)' : 'var(--status-error)',
                background: mcpStatus.ok ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
                borderColor: mcpStatus.ok ? 'var(--status-success-border)' : 'var(--status-error-border)',
              }}
            >
              <div className="flex items-center gap-2 font-medium">
                {mcpStatus.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{mcpStatus.message}</span>
              </div>
              {mcpStatus.tools && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mcpStatus.tools.map((tool) => (
                    <span key={tool} className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-page)] text-[var(--text-primary)] border border-[var(--border-hairline)]">
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Client Tabs */}
          <div className="space-y-3">
            <div className="flex gap-1 border-b border-[var(--border-hairline)]">
              {(['claude', 'chatgpt', 'gemini'] as const).map((client) => (
                <button
                  key={client}
                  type="button"
                  onClick={() => setMcpTab(client)}
                  className={`px-4 py-2 text-xs font-medium border-b-2 capitalize transition-colors cursor-pointer ${
                    mcpTab === client
                      ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {client === 'chatgpt' ? 'ChatGPT' : client}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold">{clientSnippets[mcpTab].title}</div>
              <p className="text-xs text-[var(--text-secondary)]">{clientSnippets[mcpTab].note}</p>
              <pre className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] font-mono text-[11px] text-[var(--text-secondary)] overflow-x-auto">
                {clientSnippets[mcpTab].code}
              </pre>
            </div>
          </div>

          {/* Workspace MCP Access Tokens */}
          <div className="pt-6 border-t border-[var(--border-hairline)] space-y-4">
            <div>
              <h3 className="text-sm font-semibold">Workspace MCP Access Tokens</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Tokens are SHA-256 hashed in Supabase and can be revoked at any time.
              </p>
            </div>

            <form onSubmit={handleCreateMcpToken} className="flex gap-2">
              <input
                type="text"
                maxLength={60}
                value={newTokenName}
                onChange={(e) => setNewTokenName(e.target.value)}
                placeholder="Token label (e.g., Claude Desktop)"
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs outline-none"
              />
              <button
                type="submit"
                disabled={creatingToken}
                className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {creatingToken ? 'Generating…' : 'Generate Token'}
              </button>
            </form>

            {createdToken && (
              <div className="p-3.5 rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] space-y-1.5 text-xs">
                <div className="font-semibold" style={{ color: 'var(--status-success)' }}>
                  Copy your new MCP token now (shown once):
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] bg-[var(--bg-page)] px-3 py-2 rounded-lg border border-[var(--border-hairline)]">
                  <span className="truncate">{createdToken}</span>
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard.writeText(createdToken); notify({ tone: 'success', title: 'Token copied' }); }}
                    className="inline-flex items-center gap-1 text-[var(--text-primary)] cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              </div>
            )}

            {mcpTokens.length > 0 && (
              <div className="space-y-2">
                {mcpTokens.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] text-xs"
                  >
                    <div>
                      <div className="font-medium">{t.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Created {new Date(t.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevokeMcpToken(t.id)}
                      className="text-xs text-rose-500 hover:underline cursor-pointer"
                    >
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
