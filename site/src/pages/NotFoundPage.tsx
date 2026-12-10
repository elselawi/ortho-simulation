import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../shared/brand';
import { useDocumentTitle } from '../lib/hooks';
import { BrandLink } from '../components/Brand';

export function NotFoundPage() {
  useDocumentTitle(`Not found — ${BRAND.name}`);
  return (
    <div className="not-found">
      <header className="not-found__bar">
        <BrandLink />
        <Link to="/" className="text-button">
          <ArrowLeft size={14} aria-hidden="true" />
          Back to the library
        </Link>
      </header>
      <main className="not-found__main">
        <p className="eyebrow">404 — Off the arch</p>
        <h1>
          This page isn’t in
          <br />
          <em>the library.</em>
        </h1>
        <p>
          The reel may have moved, or the link was mistyped. Everything that is published lives in
          the library.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="button button--mint button--large">
            Browse the library
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/admin" className="button button--ghost button--large">
            Open {BRAND.studio}
          </Link>
        </div>
        <span className="not-found__mark" aria-hidden="true">
          {BRAND.wordmark}.
        </span>
      </main>
    </div>
  );
}
