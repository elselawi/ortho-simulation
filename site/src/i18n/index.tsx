import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LOCALE_META, parseLocalePath } from '../../shared/locales';
import type { VideoLang } from '../../shared/types';
import { DICTIONARIES, type TranslationKey } from './strings';

const STORAGE_KEY = 'cusp:lang';

/**
 * Time zones where Arabic is the dominant language. Browser language always
 * wins; this is only the fallback when the browser exposes neither English nor
 * Arabic as a preference.
 */
const ARABIC_TIMEZONES = new Set([
  'Asia/Baghdad',
  'Asia/Riyadh',
  'Asia/Dubai',
  'Asia/Qatar',
  'Asia/Kuwait',
  'Asia/Bahrain',
  'Asia/Muscat',
  'Asia/Amman',
  'Asia/Beirut',
  'Asia/Damascus',
  'Asia/Aden',
  'Asia/Sanaa',
  'Asia/Gaza',
  'Asia/Hebron',
  'Asia/Jerusalem',
  'Africa/Cairo',
  'Africa/Khartoum',
  'Africa/Tripoli',
  'Africa/Tunis',
  'Africa/Algiers',
  'Africa/Casablanca',
  'Africa/Nouakchott',
  'Africa/Djibouti',
  'Africa/Mogadishu',
  'Africa/El_Aaiun',
  'Atlantic/Canary'
]);

export interface I18nValue {
  lang: VideoLang;
  dir: 'ltr' | 'rtl';
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  setLangPreference: (lang: VideoLang) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function readStoredLang(): VideoLang | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'ar' || value === 'en' ? value : null;
  } catch {
    return null;
  }
}

export function storeLangPreference(lang: VideoLang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* storage may be unavailable; the URL still carries the language */
  }
}

/**
 * The convention most multilingual sites use: an explicit choice wins, then the
 * browser's preferred language, then the time zone as a region hint.
 */
export function detectBrowserLang(): VideoLang {
  const stored = readStoredLang();
  if (stored) return stored;

  if (typeof navigator !== 'undefined') {
    const candidates =
      navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language];
    for (const candidate of candidates) {
      const code = (candidate ?? '').toLowerCase();
      if (code.startsWith('ar')) return 'ar';
      if (code.startsWith('en')) return 'en';
    }
  }

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (ARABIC_TIMEZONES.has(timeZone)) return 'ar';
  } catch {
    /* ignore environments without Intl time zone data */
  }

  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = parseLocalePath(location.pathname);
  const redirected = useRef(false);

  useEffect(() => {
    const meta = LOCALE_META[lang];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
  }, [lang]);

  useEffect(() => {
    if (redirected.current) return;
    if (location.pathname !== '/') return;
    redirected.current = true;
    if (detectBrowserLang() === 'ar') {
      navigate(
        { pathname: '/ar', search: location.search, hash: location.hash },
        { replace: true }
      );
    }
  }, [location.pathname, location.search, location.hash, navigate]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      let value: string = DICTIONARIES[lang][key] ?? DICTIONARIES.en[key] ?? key;
      if (vars) {
        value = value.replace(/\{(\w+)\}/g, (match, name: string) =>
          name in vars ? String(vars[name]) : match
        );
      }
      return value;
    },
    [lang]
  );

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      dir: LOCALE_META[lang].dir,
      t,
      setLangPreference: storeLangPreference
    }),
    [lang, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}

export function useLang(): VideoLang {
  return useI18n().lang;
}

export function useT(): I18nValue['t'] {
  return useI18n().t;
}
