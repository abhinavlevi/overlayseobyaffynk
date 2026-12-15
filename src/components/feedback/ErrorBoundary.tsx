'use client';

import React from 'react';
import { ErrorState } from '@/components/ui/StateCards';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[OverlaySEO ErrorBoundary]', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <ErrorState
            title="Something interrupted this view"
            description="Your workspace data is safe. Reload this view to recover."
            onRetry={() => this.setState({ hasError: false })}
            homeHref="/"
          />
        </div>
      );
    }
    return this.props.children;
  }
}
