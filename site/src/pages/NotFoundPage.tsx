import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../shared/brand';
import { localePath } from '../../shared/locales';
import { useDocumentTitle } from '../lib/hooks';
import { BrandLink } from '../components/Brand';
import { useI18n } from '../i18n';

export function NotFoundPage() {
  const { lang, t } = useI18n();
  useDocumentTitle(t('notFound.docTitle', { brand: BRAND.name }));
  return (
    <div className="not-found">
      <header className="not-found__bar">
        <BrandLink />
        <Link to={localePath(lang, '/')} className="text-button">
          <ArrowLeft size={14} aria-hidden="true" className="rtl-flip" />
          {t('notFound.back')}
        </Link>
      </header>
      <main className="not-found__main">
        <p className="eyebrow">{t('notFound.eyebrow')}</p>
        <h1>
          {t('notFound.headingLead')}
          <br />
          <em>{t('notFound.headingAccent')}</em>
        </h1>
        <p>{t('notFound.body')}</p>
        <div className="not-found__actions">
          <Link to={localePath(lang, '/')} className="button button--mint button--large">
            {t('notFound.browse')}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/admin" className="button button--ghost button--large">
            {t('notFound.openStudio', { studio: BRAND.studio })}
          </Link>
        </div>
        <span className="not-found__mark" aria-hidden="true">
          {BRAND.wordmark}.
        </span>
      </main>
    </div>
  );
}
