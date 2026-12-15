'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { AffynkLogo } from '@/components/AffynkLogo';

function InviteAcceptContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/workspaces/invitations/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/invite?token=${token}`)}`);
        return;
      }
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Could not accept invitation.');
      }
      setAccepted(true);
      setTimeout(() => router.push('/dashboard'), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invitation acceptance failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 space-y-6 text-center shadow-xl">
        <div className="flex justify-center">
          <AffynkLogo size={24} showWordmark />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold tracking-tight">Workspace Invitation</h1>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Accept this invitation with your verified OverlaySEO account to join the workspace.
          </p>
        </div>

        {!token ? (
          <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-500">
            Invitation token is missing from the URL.
          </div>
        ) : accepted ? (
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-500 flex items-center justify-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Invitation accepted! Redirecting to dashboard…
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-500">
                {error}
              </div>
            )}
            <button
              type="button"
              onClick={handleAccept}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {loading ? 'Verifying Invitation…' : 'Accept Invitation'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        <div className="pt-2 text-xs text-[var(--text-muted)]">
          Need to sign in first?{' '}
          <Link href={`/login?next=${encodeURIComponent(`/invite?token=${token}`)}`} className="underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]" />}>
      <InviteAcceptContent />
    </Suspense>
  );
}
