import type {
  AdminAnalytics,
  AdminSession,
  AdminStats,
  AdminVideo,
  PublicVideo,
  StatsResponse,
  TagsResponse,
  UploadedMedia,
  VideoLang,
  VideoDraftPayload,
  VideosResponse,
  AdminVideosResponse
} from '../../shared/types';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = 'request_failed') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      accept: 'application/json',
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...(init.headers ?? {})
    },
    ...init
  });

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const record = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : null;
    const message =
      (typeof record?.message === 'string' && record.message) ||
      (typeof record?.error === 'string' && record.error) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, typeof record?.error === 'string' ? record.error : undefined);
  }

  return payload as T;
}

export async function fetchVideos(lang: VideoLang = 'en'): Promise<PublicVideo[]> {
  const data = await request<VideosResponse>(`/api/videos?limit=200&lang=${lang}`);
  return data.videos;
}

export async function fetchTags(lang: VideoLang = 'en'): Promise<TagsResponse['tags']> {
  const data = await request<TagsResponse>(`/api/tags?lang=${lang}`);
  return data.tags;
}

export async function fetchVideo(slug: string, lang: VideoLang = 'en'): Promise<PublicVideo> {
  const data = await request<{ video: PublicVideo }>(
    `/api/videos/${encodeURIComponent(slug)}?lang=${lang}`
  );
  return data.video;
}

export async function postView(slug: string): Promise<number> {
  const data = await request<{ views: number }>(`/api/videos/${encodeURIComponent(slug)}/view`, {
    method: 'POST'
  });
  return data.views;
}

export async function postLike(slug: string, action: 'like' | 'unlike'): Promise<number> {
  const data = await request<{ likes: number }>(`/api/videos/${encodeURIComponent(slug)}/like`, {
    method: 'POST',
    body: JSON.stringify({ action })
  });
  return data.likes;
}

export async function adminSession(): Promise<AdminSession> {
  return request<AdminSession>('/api/admin/session');
}

export async function adminLogin(username: string, password: string): Promise<AdminSession> {
  return request<AdminSession>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
}

export async function adminLogout(): Promise<void> {
  await request<{ authenticated: boolean }>('/api/admin/logout', { method: 'POST' });
}

export async function adminFetchVideos(): Promise<AdminVideo[]> {
  const data = await request<AdminVideosResponse>('/api/admin/videos');
  return data.videos;
}

export async function adminFetchStats(): Promise<AdminStats> {
  const data = await request<StatsResponse>('/api/admin/stats');
  return data.stats;
}

export async function adminFetchAnalytics(refresh = false): Promise<AdminAnalytics> {
  const data = await request<{ analytics: AdminAnalytics }>(
    `/api/admin/analytics${refresh ? '?refresh=1' : ''}`
  );
  return data.analytics;
}

export async function adminCreateVideo(payload: VideoDraftPayload): Promise<AdminVideo> {
  const data = await request<{ video: AdminVideo }>('/api/admin/videos', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return data.video;
}

export async function adminUpdateVideo(id: string, payload: VideoDraftPayload): Promise<AdminVideo> {
  const data = await request<{ video: AdminVideo }>(`/api/admin/videos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
  return data.video;
}

export async function adminDeleteVideo(id: string): Promise<void> {
  await request<{ deleted: boolean }>(`/api/admin/videos/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export async function uploadMedia(
  blob: Blob,
  kind: 'video' | 'poster' | 'preview',
  filename: string,
  onProgress?: (fraction: number) => void
): Promise<UploadedMedia> {
  return new Promise<UploadedMedia>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `/api/admin/media?kind=${kind}&filename=${encodeURIComponent(filename)}`
    );
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', blob.type || (kind === 'poster' ? 'image/jpeg' : 'video/mp4'));
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(event.loaded / event.total);
    };
    xhr.onerror = () => reject(new ApiError('The upload lost its connection. Check your network and retry.', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled.', 0));
    xhr.onload = () => {
      let payload: unknown = null;
      try {
        payload = JSON.parse(xhr.responseText) as unknown;
      } catch {
        payload = null;
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload) {
        resolve(payload as UploadedMedia);
        return;
      }
      const record = typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : null;
      const message =
        typeof record?.message === 'string'
          ? record.message
          : typeof record?.error === 'string'
            ? record.error
            : `Upload failed (${xhr.status})`;
      reject(new ApiError(message, xhr.status, typeof record?.error === 'string' ? record.error : undefined));
    };

    xhr.send(blob);
  });
}
