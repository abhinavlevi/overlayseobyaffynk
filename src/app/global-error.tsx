'use client';

import React from 'react';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#08090a',
          color: '#f7f8f8',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '460px', textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: '#8a8f98', marginBottom: '12px', fontFamily: 'monospace' }}>
            500 · Application Recovery
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 600, margin: '0 0 12px' }}>
            We hit an unexpected error
          </h1>
          <p style={{ fontSize: '14px', color: '#8a8f98', lineHeight: 1.6, margin: '0 0 24px' }}>
            OverlaySEO could not render this page. Your saved workspace data is safe — try reloading or return to the homepage.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                background: '#f7f8f8',
                color: '#08090a',
                fontSize: '13px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#f7f8f8',
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              Go to homepage
            </a>
          </div>
          {error?.digest && (
            <p style={{ marginTop: '20px', fontSize: '11px', color: '#6e747e', fontFamily: 'monospace' }}>
              Reference ID: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
