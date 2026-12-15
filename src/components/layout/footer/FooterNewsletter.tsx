'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { cleanText, INPUT_LIMITS } from '@/lib/security/sanitizeInput';
import { useToast } from '@/components/feedback/ToastProvider';

export function FooterNewsletter() {
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not subscribe right now.');
      }
      setSuccessMsg(data.message);
      setEmail('');
      notify({ tone: 'success', title: 'Subscribed', description: data.message });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Subscription failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-[#0d0e12] p-5 sm:p-6 space-y-3.5">
      <div className="space-y-1">
        <div className="text-sm font-semibold text-[#f7f8f8]">Get better at being discovered.</div>
        <p className="text-xs text-[#8a8f98] leading-relaxed">
          Useful insights on SEO, AEO, GEO and the changing world of search. No unnecessary noise.
        </p>
      </div>

      {successMsg ? (
        <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      ) : (
        <form onSubmit={handleSubscribe} className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-white/[0.1] bg-[#08090a] focus-within:border-white/30 transition-colors">
              <Mail className="w-3.5 h-3.5 text-[#6e747e] shrink-0" />
              <input
                type="email"
                required
                maxLength={INPUT_LIMITS.email}
                value={email}
                onChange={(e) => {
                  setEmail(cleanText(e.target.value, INPUT_LIMITS.email));
                  setError(null);
                }}
                placeholder="you@company.com"
                aria-label="Email address for search insights"
                className="w-full bg-transparent text-xs text-[#f7f8f8] placeholder:text-[#5e646e] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-[#f7f8f8] hover:bg-white text-[#08090a] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <>Subscribe <ArrowRight className="w-3.5 h-3.5" /></>}
            </button>
          </div>
          {error && <p role="alert" className="text-[11px] text-rose-400">{error}</p>}
          <p className="text-[10px] text-[#6e747e]">We respect your inbox. Unsubscribe anytime.</p>
        </form>
      )}
    </div>
  );
}
