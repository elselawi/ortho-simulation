import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { BrandLink } from './Brand';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('orthoreels render error', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="app-error">
        <BrandLink />
        <p className="eyebrow">A frame dropped</p>
        <h1>
          Something went <em>out of frame.</em>
        </h1>
        <p>The interface hit an unexpected error. Reloading usually brings it back.</p>
        <button type="button" className="button button--mint" onClick={() => window.location.reload()}>
          <RotateCcw size={15} aria-hidden="true" />
          Reload the site
        </button>
      </div>
    );
  }
}
