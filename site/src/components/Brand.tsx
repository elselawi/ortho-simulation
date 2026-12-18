import { Link } from 'react-router-dom';
import { BRAND } from '../../shared/brand';
import { localePath } from '../../shared/locales';
import { useI18n, useT } from '../i18n';

const LOGO_URL = new URL('../../logo.svg', import.meta.url).href;

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <img
      src={LOGO_URL}
      className={`brand-mark ${className}`.trim()}
      alt=""
      width={40}
      height={40}
      decoding="async"
    />
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`wordmark ${className}`.trim()}>{BRAND.wordmark}</span>;
}

export function Brand({
  compact = false,
  className = ''
}: {
  compact?: boolean;
  className?: string;
}) {
  const t = useT();
  return (
    <span className={`brand ${compact ? 'brand--compact' : ''} ${className}`.trim()}>
      <BrandMark />
      <span className="brand__type">
        <Wordmark />
        {!compact && <span className="brand__tagline">{t('brand.tagline')}</span>}
      </span>
    </span>
  );
}

export function BrandLink({
  compact = false,
  className = ''
}: {
  compact?: boolean;
  className?: string;
}) {
  const { lang, t } = useI18n();
  return (
    <Link
      to={localePath(lang, '/')}
      aria-label={t('brand.homeAria', { name: BRAND.name })}
      className={`brand-link ${className}`.trim()}
    >
      <Brand compact={compact} />
    </Link>
  );
}
