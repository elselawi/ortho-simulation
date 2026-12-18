import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { WatchPage } from './pages/WatchPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { track } from './lib/analytics';
import { parseLocalePath } from '../shared/locales';
import { useI18n } from './i18n';

function ScrollManager() {
  const location = useLocation();
  useEffect(() => {
    if (parseLocalePath(location.pathname).path.startsWith('/watch/')) return;
    if (location.hash) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);
  return null;
}

function AnalyticsPageviews() {
  const location = useLocation();
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    const path = location.pathname;
    const localized = parseLocalePath(path);
    if (localized.path.startsWith('/admin')) {
      previousPath.current = path;
      return;
    }
    if (previousPath.current === path) return;
    previousPath.current = path;
    track('$pageview', {
      path,
      page_type:
        localized.path === '/'
          ? 'library'
          : localized.path.startsWith('/watch/')
            ? 'reel'
            : 'page',
      language: localized.lang,
      $current_url: window.location.href
    });
  }, [location.pathname]);
  return null;
}

function HomeRoute() {
  const { lang } = useI18n();
  return <HomePage key={lang} />;
}

function WatchRoute() {
  const { lang } = useI18n();
  return <WatchPage key={lang} />;
}

export function App() {
  return (
    <>
      <ScrollManager />
      <AnalyticsPageviews />
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/ar" element={<HomeRoute />} />
        <Route path="/watch/:slug" element={<WatchRoute />} />
        <Route path="/ar/watch/:slug" element={<WatchRoute />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
