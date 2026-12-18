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
    const arabic =
      typeof document !== 'undefined' && document.documentElement.lang === 'ar';
    return (
      <div className="app-error">
        <BrandLink />
        <p className="eyebrow">{arabic ? 'سقط إطار' : 'A frame dropped'}</p>
        <h1>
          {arabic ? (
            <>
              خرج شيء <em>عن الإطار.</em>
            </>
          ) : (
            <>
              Something went <em>out of frame.</em>
            </>
          )}
        </h1>
        <p>
          {arabic
            ? 'واجهت الواجهة خطأً غير متوقع. إعادة التحميل تعيدها عادةً.'
            : 'The interface hit an unexpected error. Reloading usually brings it back.'}
        </p>
        <button type="button" className="button button--mint" onClick={() => window.location.reload()}>
          <RotateCcw size={15} aria-hidden="true" />
          {arabic ? 'إعادة تحميل الموقع' : 'Reload the site'}
        </button>
      </div>
    );
  }
}
