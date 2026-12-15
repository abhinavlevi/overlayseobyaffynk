'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  FileCode2,
  Globe,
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
  const [method, setMethod] = useState<Method>('dns_txt');
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(verificationError || null);

  const txtRecord = `overlayseo-verify=${verificationToken}`;
  const metaTag = `<meta name="overlayseo-verification" content="${verificationToken}" />`;
  const filePath = `https://${rootDomain}/.well-known/overlayseo-verify.txt`;

  const copyValue = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    notify({ tone: 'success', title: 'Copied', description: `${label} copied to clipboard.` });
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
              Your domain is saved as <span className="font-semibold">pending verification</span>.
              Visual Studio and full site operations unlock only after we verify that you control{' '}
              <span className="font-mono">{rootDomain}</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Method Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dns_txt' as Method, label: 'DNS TXT Record', icon: Globe },
          { id: 'html_file' as Method, label: 'HTML File', icon: FileCode2 },
          { id: 'meta_tag' as Method, label: 'Meta Tag', icon: Tag },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = method === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMethod(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                active
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent'
                  : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Instructions */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4 space-y-3 text-xs">
        {method === 'dns_txt' && (
          <>
            <p className="text-[var(--text-secondary)]">
              Add the following <span className="font-semibold">TXT record</span> to the DNS
              settings for <span className="font-mono font-semibold">{rootDomain}</span>:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-[11px]">
              <span className="truncate">{txtRecord}</span>
              <button
                type="button"
                onClick={() => copyValue(txtRecord, 'DNS TXT record')}
                className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                aria-label="Copy DNS TXT record"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}

        {method === 'html_file' && (
          <>
            <p className="text-[var(--text-secondary)]">
              Create a plain text file accessible at{' '}
              <span className="font-mono font-semibold break-all">{filePath}</span> containing:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-[11px]">
              <span className="truncate">{verificationToken}</span>
              <button
                type="button"
                onClick={() => copyValue(verificationToken, 'Verification token')}
                className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
                aria-label="Copy verification token"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}

        {method === 'meta_tag' && (
          <>
            <p className="text-[var(--text-secondary)]">
              Add this meta tag inside the <span className="font-mono">&lt;head&gt;</span> of{' '}
              <span className="font-mono font-semibold">https://{rootDomain}</span>:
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
          </>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center justify-end">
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
