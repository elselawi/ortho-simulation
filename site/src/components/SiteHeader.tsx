import { ArrowUpRight, Info, LayoutGrid, Play, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { localePath } from '../../shared/locales';
import { BrandLink } from './Brand';
import { LanguageSwitch } from './LanguageSwitch';
import { useI18n } from '../i18n';

export function SiteHeader({
  feedSlug,
  count
}: {
  feedSlug?: string | null;
  count?: number;
}) {
  const { lang, t } = useI18n();
  const feedHref = localePath(lang, feedSlug ? `/watch/${feedSlug}` : '/');

  return (
    <header className="site-topbar">
      <div className="site-topbar__inner">
        <div className="site-topbar__brand">
          <BrandLink compact />
        </div>

        <nav className="site-topbar__nav" aria-label={t('nav.primary')}>
          <a
            href="#library"
            className="site-topbar__link site-topbar__link--library is-active"
            aria-current="page"
            aria-label={t('nav.library')}
            title={t('nav.library')}
          >
            <LayoutGrid size={17} aria-hidden="true" />
            <span>{t('nav.library')}</span>
            {typeof count === 'number' && <small>{String(count).padStart(2, '0')}</small>}
          </a>
          <Link
            to={feedHref}
            className="site-topbar__link site-topbar__link--feed"
            aria-label={t('nav.feed')}
            title={t('nav.feed')}
          >
            <Play size={17} fill="currentColor" aria-hidden="true" />
            <span>{t('nav.feed')}</span>
            <ArrowUpRight size={12} className="site-topbar__arrow rtl-flip" aria-hidden="true" />
          </Link>
          <a
            href="#about"
            className="site-topbar__link site-topbar__link--about"
            aria-label={t('nav.about')}
            title={t('nav.about')}
          >
            <Info size={17} aria-hidden="true" />
            <span>{t('nav.about')}</span>
          </a>
          <Link
            to="/admin"
            className="site-topbar__link site-topbar__link--studio"
            aria-label={t('nav.studio')}
            title={t('nav.studio')}
          >
            <Settings2 size={17} aria-hidden="true" />
            <span>{t('nav.studio')}</span>
          </Link>
        </nav>

        <LanguageSwitch className="site-topbar__lang" />

        <Link to={feedHref} className="button button--mint button--compact site-topbar__cta">
          <Play size={14} fill="currentColor" aria-hidden="true" />
          {t('nav.enterFeed')}
        </Link>
      </div>
    </header>
  );
}
