import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { WatchPage } from './pages/WatchPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { track } from './lib/analytics';

function ScrollManager() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname.startsWith('/watch/')) return;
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
    if (path.startsWith('/admin')) {
      previousPath.current = path;
      return;
    }
    if (previousPath.current === path) return;
    previousPath.current = path;
    track('$pageview', {
      path,
      page_type: path === '/' ? 'library' : path.startsWith('/watch/') ? 'reel' : 'page',
      $current_url: window.location.href
    });
  }, [location.pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollManager />
      <AnalyticsPageviews />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/watch/:slug" element={<WatchPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
