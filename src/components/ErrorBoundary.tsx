// UI crash boundary — hardening addition (the legacy app had no error
// handling at all; a single bad render killed the whole page). Catches
// render/lifecycle errors below it and offers a reload instead of a white
// screen. Data-load errors are handled separately (status === 'error' on
// the home page), so this only fires on genuine UI bugs.

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface BoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Samskara UI error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="wrap" style={{ padding: '96px 20px', textAlign: 'center' }}>
          <h1>Something went wrong</h1>
          <p className="lead">
            The app hit an unexpected error. Reloading usually fixes it — your
            content stays available offline.
          </p>
          <button
            type="button"
            className="btn primary"
            onClick={() => location.reload()}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}