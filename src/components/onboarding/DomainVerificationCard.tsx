'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Globe,
  Info,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useToast } from '@/components/feedback/ToastProvider';

type Method = 'dns_txt' | 'html_file' | 'meta_tag';

export function DomainVerificationCard({
  rootDomain,
  verificationToken,
  verified,
  verificationMethod,
  verifiedAt,
  verificationError,
  onVerified,
}: {
  rootDomain: string;
  verificationToken: string;
  verified: boolean;
  verificationMethod?: string | null;
  verifiedAt?: string | null;
  verificationError?: string | null;
  onVerified?: () => void;
}) {
  const { notify } = useToast();
  const [method, setMethod] = useState<Method>('meta_tag');
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(verificationError || null);

  const txtRecord = `overlayseo-verify=${verificationToken}`;
  const metaTag = `<meta name="overlayseo-verification" content="${verificationToken}" />`;
  const filePath = `https://${rootDomain}/.well-known/overlayseo-verify.txt`;

  const copyValue = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    notify({ tone: 'success', title: 'Copied', description: `${label} copied to clipboard.` });
  };

  const downloadVerificationFile = () => {
    const blob = new Blob([verificationToken], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'overlayseo-verify.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify({
      tone: 'success',
      title: 'Downloaded overlayseo-verify.txt',
      description: 'Upload this file into /.well-known/ on your website.',
    });
  };

  const copyTeammateInstructions = () => {
    const text =
      method === 'meta_tag'
        ? `Hi! Please add this safe verification meta tag inside the <head> of https://${rootDomain} so we can verify ownership in OverlaySEO:\n\n${metaTag}`
        : method === 'html_file'
          ? `Hi! Please upload a plain text file at ${filePath} containing only this token so we can verify ownership in OverlaySEO:\n\n${verificationToken}`
          : `Hi! Please add this passive DNS TXT record on ${rootDomain} (it does not affect website or email routing):\n\nType: TXT\nHost / Name: @\nValue: ${txtRecord}`;
    copyValue(text, 'Instructions for your team');
  };

  const handleVerify = async () => {
    setChecking(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/websites/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const json = await res.json();
      if (!res.ok || !json.verified) {
        setErrorMsg(json.error || 'Verification check did not match your token.');
        notify({ tone: 'error', title: 'Verification failed', description: json.error });
        return;
      }
      notify({
        tone: 'success',
        title: 'Domain verified',
        description: `${rootDomain} ownership confirmed via ${method.replace('_', ' ')}.`,
      });
      onVerified?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verification request failed.';
      setErrorMsg(msg);
    } finally {
      setChecking(false);
    }
  };

  if (verified) {
    return (
      <section
        id="verify-domain"
        className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Domain ownership verified ({rootDomain})
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Verified via {verificationMethod?.replace('_', ' ') || 'token'}
              {verifiedAt ? ` on ${new Date(verifiedAt).toLocaleDateString()}` : ''}. All permitted
              subdomains of {rootDomain} are unlocked for crawling and Visual Studio.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 shrink-0">
          <CheckCircle2 className="w-4 h-4" /> Verified
        </span>
      </section>
    );
  }

  return (
    <section
      id="verify-domain"
      className="rounded-2xl border border-amber-500/30 bg-[var(--bg-elevated)] p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Verify ownership of {rootDomain}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              Pick whichever option is easiest for you or your team. All three methods are{' '}
              <span className="font-semibold text-[var(--text-primary)]">read-only &amp; 100% safe</span>
              —they only confirm you own <span className="font-mono">{rootDomain}</span> and never
              change your site, traffic, or email.
            </p>
          </div>
        </div>
      </div>

      {/* Method Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          {
            id: 'meta_tag' as Method,
            label: 'HTML Meta Tag',
            badge: 'Best for SEO / CMS',
            icon: Tag,
          },
          {
            id: 'dns_txt' as Method,
            label: 'DNS TXT Record',
            badge: 'Firewall-proof',
            icon: Globe,
          },
          {
            id: 'html_file' as Method,
            label: 'Verification File',
            badge: 'For Developers',
            icon: FileCode2,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = method === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMethod(tab.id)}
              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                  : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {tab.label}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  active
                    ? 'bg-white/15 text-current'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Instructions */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3 text-xs">
        {method === 'meta_tag' && (
          <>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              <span className="font-semibold text-[var(--text-primary)]">No DNS or server access needed.</span>{' '}
              Paste this tag into your site&apos;s <span className="font-mono">&lt;head&gt;</span>{' '}
              (in WordPress via <span className="font-medium">WPCode / Header &amp; Footer</span>,
              Webflow <span className="font-medium">Custom Code</span>, Shopify{' '}
              <span className="font-medium">theme.liquid</span>, or{' '}
              <span className="font-medium">Google Tag Manager</span>):
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-[11px]">
              <span className="truncate">{metaTag}</span>
              <button
                type="button"
                onClick={() => copyValue(metaTag, 'Meta verification tag')}
                className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                aria-label="Copy meta tag"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="flex items-start gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              Note: If your site has an aggressive bot firewall (like SiteGround Anti-Bot), use{' '}
              <button
                type="button"
                onClick={() => setMethod('dns_txt')}
                className="underline font-medium text-[var(--text-primary)]"
              >
                DNS TXT Record
              </button>{' '}
              instead so verification never gets blocked.
            </p>
          </>
        )}

        {method === 'dns_txt' && (
          <>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Add a passive <span className="font-semibold text-[var(--text-primary)]">TXT record</span>{' '}
              in your domain registrar or DNS provider (Cloudflare, GoDaddy, Namecheap, SiteGround).
              This is a harmless text label—it will <span className="font-semibold">never</span> affect
              your website, email, or traffic:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">Type</div>
                <div className="font-mono font-semibold mt-0.5">TXT</div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
                <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">Host / Name</div>
                <div className="font-mono font-semibold mt-0.5">@ (or {rootDomain})</div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 flex items-center justify-between gap-2 sm:col-span-1">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)]">Value</div>
                  <div className="font-mono truncate mt-0.5">{txtRecord}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(txtRecord, 'DNS TXT record')}
                  className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                  aria-label="Copy DNS TXT record"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}

        {method === 'html_file' && (
          <>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Download the verification file and upload it to your website so it is reachable at{' '}
              <span className="font-mono font-semibold break-all">{filePath}</span>:
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-[11px]">
              <span className="truncate">{verificationToken}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={downloadVerificationFile}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] font-sans text-[11px] font-medium"
                >
                  <Download className="w-3 h-3" /> Download .txt
                </button>
                <button
                  type="button"
                  onClick={() => copyValue(verificationToken, 'Verification token')}
                  className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Copy verification token"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={copyTeammateInstructions}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
        >
          <Copy className="w-3.5 h-3.5" /> Copy instructions for dev / IT
        </button>
        <button
          type="button"
          onClick={handleVerify}
          disabled={checking}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {checking ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking...
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5" /> Verify Domain Now
            </>
          )}
        </button>
      </div>
    </section>
  );
}
