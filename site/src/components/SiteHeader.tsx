import { ArrowUpRight, LayoutGrid, Play, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../shared/brand';
import { BrandLink } from './Brand';

export function SiteHeader({
  feedSlug,
  count
}: {
  feedSlug?: string | null;
  count?: number;
}) {
  const feedHref = feedSlug ? `/watch/${feedSlug}` : '/';

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <BrandLink compact />
      </div>
      <p className="app-header__tagline">The orthodontic motion library</p>

      <nav className="app-nav" aria-label="Primary">
        <a
          href="#library-shelf"
          className="app-nav-link is-active app-nav-link--library"
          aria-current="page"
          aria-label="Library"
          title="Library"
        >
          <LayoutGrid size={18} aria-hidden="true" />
          <span>Library</span>
          {typeof count === 'number' && <small>{String(count).padStart(2, '0')}</small>}
        </a>
        <Link to={feedHref} className="app-nav-link app-nav-link--feed" aria-label="The feed" title="The feed">
          <Play size={18} fill="currentColor" aria-hidden="true" />
          <span>The feed</span>
          <ArrowUpRight size={13} className="app-nav-link__arrow" aria-hidden="true" />
        </Link>
        <Link to="/admin" className="app-nav-link" aria-label="Studio" title="Studio">
          <Settings2 size={18} aria-hidden="true" />
          <span>Studio</span>
        </Link>
      </nav>

      <div className="app-header__bottom">
        <Link to={feedHref} className="button button--mint app-header__cta">
          <Play size={14} fill="currentColor" aria-hidden="true" />
          Enter the feed
        </Link>
        <div className="app-header__status">
          <span className="app-header__status-dot" aria-hidden="true" />
          Library open
        </div>
        <span className="app-header__copyright">© {BRAND.year} {BRAND.name}</span>
      </div>
    </header>
  );
}
