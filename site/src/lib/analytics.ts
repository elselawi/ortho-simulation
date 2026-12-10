type PostHogClient = (typeof import('posthog-js'))['default'];
type QueuedEvent = { event: string; properties: Record<string, unknown> };

const projectToken = (import.meta.env.VITE_POSTHOG_PROJECT_TOKEN ?? '').trim();
const apiHost = (import.meta.env.VITE_POSTHOG_HOST ?? 'https://us.i.posthog.com').trim();
const enabledInDev = (import.meta.env.VITE_POSTHOG_ENABLE_DEV ?? '').trim() === 'true';
let initialized = false;
let client: PostHogClient | null = null;
let queue: QueuedEvent[] = [];

/**
 * Load PostHog asynchronously so analytics never delays the public app's first
 * paint. Events captured before the SDK is ready are queued and flushed once.
 * Localhost tracking is disabled unless VITE_POSTHOG_ENABLE_DEV=true.
 */
export function initAnalytics(): void {
  if (initialized || !projectToken) return;
  if (import.meta.env.DEV && !enabledInDev) return;
  initialized = true;

  void import('posthog-js')
    .then(({ default: posthog }) => {
      posthog.init(projectToken, {
        api_host: apiHost,
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: false,
        person_profiles: 'identified_only',
        disable_session_recording: true,
        disable_surveys: true,
        respect_dnt: true,
        persistence: 'localStorage+cookie'
      });
      posthog.register({
        site: 'orthoreels',
        surface: 'public',
        environment: import.meta.env.PROD ? 'production' : 'development'
      });
      client = posthog;
      for (const item of queue) posthog.capture(item.event, item.properties);
      queue = [];
    })
    .catch((error: unknown) => {
      initialized = false;
      queue = [];
      console.warn('PostHog could not be initialised.', error);
    });
}

export function track(event: string, properties: Record<string, unknown> = {}): void {
  if (!initialized) return;
  if (client) {
    client.capture(event, properties);
    return;
  }
  if (queue.length < 50) queue.push({ event, properties });
}

export function analyticsIsConfigured(): boolean {
  return Boolean(projectToken) && (!import.meta.env.DEV || enabledInDev);
}
