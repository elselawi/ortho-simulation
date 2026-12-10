import { useCallback, useEffect, useRef, useState } from 'react';
import type { AdminSession, PublicVideo, TagSummary } from '../../shared/types';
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

let videoCache: VideoCache | null = null;
let inflight: Promise<PublicVideo[]> | null = null;

export function primeVideoCache(videos: PublicVideo[]): void {
  videoCache = { videos, at: Date.now() };
}

export interface VideosState {
  videos: PublicVideo[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useVideos(): VideosState {
  const [videos, setVideos] = useState<PublicVideo[]>(() => videoCache?.videos ?? []);
  const [loading, setLoading] = useState(() => !videoCache);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (force = false) => {
    if (!force && videoCache && Date.now() - videoCache.at < 20_000) {
      setVideos(videoCache.videos);
      setLoading(false);
      return;
    }
    setLoading(videoCache === null);
    try {
      if (!inflight) inflight = fetchVideos();
      const next = await inflight;
      videoCache = { videos: next, at: Date.now() };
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
      inflight = null;
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  return { videos, loading, error, refresh };
}

let tagCache: { tags: TagSummary[]; at: number } | null = null;

export function useTags(): { tags: TagSummary[]; loading: boolean } {
  const [tags, setTags] = useState<TagSummary[]>(tagCache?.tags ?? []);
  const [loading, setLoading] = useState(!tagCache);

  useEffect(() => {
    let active = true;
    if (tagCache && Date.now() - tagCache.at < 60_000) {
      setTags(tagCache.tags);
      setLoading(false);
      return;
    }
    fetchTags()
      .then((next) => {
        tagCache = { tags: next, at: Date.now() };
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
  }, []);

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
  videos: PublicVideo[] | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
} {
  const [videos, setVideos] = useState<PublicVideo[] | null>(null);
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
