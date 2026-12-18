import { Link } from 'react-router-dom';
import { localePath, parseLocalePath } from '../../shared/locales';
import type { VideoLang } from '../../shared/types';
import { VIDEO_LANGS } from '../../shared/types';
import { useI18n } from '../i18n';
import { useMediaQuery } from '../lib/hooks';

interface LanguageSwitchProps {
  /** Languages that have a page for the current content. Defaults to both. */
  available?: readonly VideoLang[];
  /** Logical path for the active reel, when the URL was changed natively. */
  path?: string;
  /** Use shorter labels for tight layouts. */
  short?: boolean;
  className?: string;
  variant?: 'default' | 'rail';
}

export function LanguageSwitch({
  available = VIDEO_LANGS,
  path: activePath,
  short = false,
  className = '',
  variant = 'default'
}: LanguageSwitchProps) {
  const { lang, t, setLangPreference } = useI18n();
  const isNarrow = useMediaQuery('(max-width: 1179px)');
  const useShort = short || (variant === 'default' && isNarrow);

  // WatchPage supplies the active logical path because native replaceState does
  // not notify React Router; other switches can use the live URL directly.
  const current =
    typeof window !== 'undefined' && window.location.pathname
      ? {
          pathname: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash
        }
      : { pathname: '/', search: '', hash: '' };
  const { path: locationPath } = parseLocalePath(current.pathname);
  const path = activePath ?? locationPath;

  return (
    <div
      className={`lang-switch ${variant === 'rail' ? 'lang-switch--rail' : ''} ${className}`.trim()}
      role="group"
      aria-label={t('lang.label')}
      dir="ltr"
    >
      {VIDEO_LANGS.map((option) => {
        const label = (() => {
          if (useShort) {
            return option === 'en' ? t('lang.shortEnglish') : t('lang.shortArabic');
          }
          return option === 'en' ? t('lang.english') : t('lang.arabic');
        })();
        const fullLabel = option === 'en' ? 'English' : 'العربية';
        const active = option === lang;
        const enabled = available.includes(option);
        const classNameOption = [
          'lang-switch__option',
          active ? 'is-active' : '',
          enabled ? '' : 'is-disabled'
        ]
          .filter(Boolean)
          .join(' ');
        const href = {
          pathname: localePath(option, path),
          search: current.search,
          hash: current.hash
        };
        const ariaLabel = active
          ? fullLabel
          : option === 'en'
            ? t('lang.switchToEnglish')
            : t('lang.switchToArabic');

        if (!enabled) {
          return (
            <span
              key={option}
              className={classNameOption}
              lang={option}
              aria-disabled="true"
              title={t('lang.unavailable')}
            >
              {label}
            </span>
          );
        }

        return (
          <Link
            key={option}
            to={href}
            lang={option}
            hrefLang={option}
            className={classNameOption}
            aria-label={ariaLabel}
            aria-current={active ? 'true' : undefined}
            onClick={() => setLangPreference(option)}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
