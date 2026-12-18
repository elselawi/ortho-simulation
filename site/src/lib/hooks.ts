import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminSession, AdminVideo, PublicVideo, TagSummary, VideoLang } from '../../shared/types';
import {
  ApiError,
  adminFetchVideos,
  adminSession,
  fetchTags,
  fetchVideos
} from './api';

interface VideoCache {
  videos: PublicVideo[];
  at: number;
}

const videoCaches = new Map<VideoLang, VideoCache>();
const inflight = new Map<VideoLang, Promise<PublicVideo[]>>();

export function primeVideoCache(videos: PublicVideo[], lang: VideoLang = 'en'): void {
  videoCaches.set(lang, { videos, at: Date.now() });
}

export interface VideosState {
  videos: PublicVideo[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  upsertVideo: (video: PublicVideo) => void;
}

export function useVideos(lang: VideoLang = 'en'): VideosState {
  const [videos, setVideos] = useState<PublicVideo[]>(() => videoCaches.get(lang)?.videos ?? []);
  const [loading, setLoading] = useState(() => !videoCaches.get(lang));
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (force = false) => {
    const cached = videoCaches.get(lang);
    if (!force && cached && Date.now() - cached.at < 20_000) {
      setVideos(cached.videos);
      setLoading(false);
      return;
    }
    setLoading(cached === undefined);
    try {
      let pending = inflight.get(lang);
      if (!pending) {
        pending = fetchVideos(lang);
        inflight.set(lang, pending);
      }
      const next = await pending;
      videoCaches.set(lang, { videos: next, at: Date.now() });
      if (mounted.current) {
        setVideos(next);
        setError(null);
        setLoading(false);
      }
    } catch (caught) {
      if (mounted.current) {
        setError(caught instanceof Error ? caught.message : 'The library could not be loaded.');
        setLoading(false);
      }
    } finally {
      inflight.delete(lang);
    }
  }, [lang]);

  useEffect(() => {
    setVideos(videoCaches.get(lang)?.videos ?? []);
    void load();
  }, [lang, load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  const upsertVideo = useCallback(
    (video: PublicVideo) => {
      const cached = videoCaches.get(lang);
      const next = cached
        ? cached.videos.some((item) => item.id === video.id)
          ? cached.videos.map((item) => (item.id === video.id ? video : item))
          : [...cached.videos, video]
        : [video];
      videoCaches.set(lang, { videos: next, at: Date.now() });
      if (mounted.current) {
        setVideos(next);
        setError(null);
        setLoading(false);
      }
    },
    [lang]
  );

  return { videos, loading, error, refresh, upsertVideo };
}

const tagCaches = new Map<VideoLang, { tags: TagSummary[]; at: number }>();

export function useTags(lang: VideoLang = 'en'): { tags: TagSummary[]; loading: boolean } {
  const [tags, setTags] = useState<TagSummary[]>(() => tagCaches.get(lang)?.tags ?? []);
  const [loading, setLoading] = useState(() => !tagCaches.get(lang));

  useEffect(() => {
    let active = true;
    const cached = tagCaches.get(lang);
    if (cached && Date.now() - cached.at < 60_000) {
      setTags(cached.tags);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchTags(lang)
      .then((next) => {
        tagCaches.set(lang, { tags: next, at: Date.now() });
        if (active) {
          setTags(next);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lang]);

  return { tags, loading };
}

interface AdminSessionState {
  session: AdminSession | null;
  loading: boolean;
}

export function useAdminSession(): AdminSessionState & { setSession: (session: AdminSession | null) => void } {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminSession()
      .then((next) => {
        if (active) setSession(next);
      })
      .catch(() => {
        if (active) setSession({ authenticated: false });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { session, loading, setSession };
}

export function useAdminLibrary(): {
  videos: AdminVideo[] | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [videos, setVideos] = useState<AdminVideo[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const next = await adminFetchVideos();
      setVideos(next);
      setError(null);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setError('unauthorized');
      } else {
        setError(caught instanceof Error ? caught.message : 'The library could not be loaded.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { videos, loading, error, reload };
}

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}

export function useBodyLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const original = document.body.classList.contains('is-locked');
    document.body.classList.add('is-locked');
    return () => {
      if (!original) document.body.classList.remove('is-locked');
    };
  }, [locked]);
}

export function useLocalStorage<T>(key: string, initial: T): [T, (value: T | ((current: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved = typeof next === 'function' ? (next as (current: T) => T)(current) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* storage may be unavailable; the UI still works in memory */
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, update];
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
