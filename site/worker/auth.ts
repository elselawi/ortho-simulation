import {
  apiError,
  clearCookie,
  getCookie,
  isRecord,
  json,
  readJson,
  serializeCookie
} from './http';

export const SESSION_COOKIE = 'cusp_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  POSTHOG_PERSONAL_API_KEY?: string;
  POSTHOG_PROJECT_ID?: string;
  POSTHOG_API_HOST?: string;
}

export interface AdminSession {
  username: string;
  issuedAt: number;
  expiresAt: number;
}

interface SessionPayload {
  u: string;
  iat: number;
  exp: number;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array {
  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function sign(payload: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

async function hasValidSignature(payload: string, signature: string, secret: string): Promise<boolean> {
  try {
    const key = await importHmacKey(secret);
    return await crypto.subtle.verify('HMAC', key, fromBase64Url(signature), encoder.encode(payload));
  } catch {
    return false;
  }
}

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function safeEqual(left: string, right: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(left), sha256(right)]);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

export function adminIsConfigured(env: Env): boolean {
  return Boolean(env.ADMIN_USERNAME && env.ADMIN_PASSWORD && env.SESSION_SECRET);
}

export async function getAdminSession(request: Request, env: Env): Promise<AdminSession | null> {
  if (!env.SESSION_SECRET) return null;
  const raw = getCookie(request, SESSION_COOKIE);
  if (!raw) return null;
  const separator = raw.lastIndexOf('.');
  if (separator <= 0) return null;
  const payload = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);
  if (!(await hasValidSignature(payload, signature, env.SESSION_SECRET))) return null;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as unknown;
    if (!isRecord(parsed)) return null;
    const session: SessionPayload = {
      u: typeof parsed.u === 'string' ? parsed.u : '',
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
      exp: typeof parsed.exp === 'number' ? parsed.exp : 0
    };
    if (!session.u || !SESSION_COOKIE) return null;
    if (session.exp * 1000 <= Date.now()) return null;
    return {
      username: session.u,
      issuedAt: session.iat * 1000,
      expiresAt: session.exp * 1000
    };
  } catch {
    return null;
  }
}

function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ?? request.headers.get('X-Forwarded-For') ?? 'local';
}

async function recentFailures(env: Env, ip: string): Promise<number> {
  const since = Date.now() - ATTEMPT_WINDOW_MS;
  const row = await env.DB.prepare(
    'SELECT COUNT(*) AS failures FROM login_attempts WHERE ip = ? AND attempted_at > ?'
  )
    .bind(ip, since)
    .first<{ failures: number }>();
  return row?.failures ?? 0;
}

async function recordFailure(env: Env, ip: string): Promise<void> {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM login_attempts WHERE attempted_at < ?').bind(now - 7 * 24 * 60 * 60 * 1000),
    env.DB.prepare('INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)').bind(ip, now)
  ]);
}

async function clearFailures(env: Env, ip: string): Promise<void> {
  await env.DB.prepare('DELETE FROM login_attempts WHERE ip = ?').bind(ip).run();
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return apiError(405, 'method_not_allowed');
  if (!adminIsConfigured(env)) {
    return apiError(
      503,
      'admin_not_configured',
      'The admin account is not configured yet. Set ADMIN_USERNAME, ADMIN_PASSWORD and SESSION_SECRET as Worker secrets.'
    );
  }

  let body: unknown;
  try {
    body = await readJson(request);
  } catch (error) {
    return apiError(400, 'invalid_request', error instanceof Error ? error.message : 'Invalid request.');
  }
  if (!isRecord(body)) return apiError(400, 'invalid_request');
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!username || !password || username.length > 200 || password.length > 500) {
    return apiError(401, 'invalid_credentials', 'Invalid username or password.');
  }

  const ip = clientIp(request);
  try {
    if ((await recentFailures(env, ip)) >= MAX_ATTEMPTS) {
      return apiError(429, 'too_many_attempts', 'Too many attempts. Try again in a few minutes.');
    }
  } catch (error) {
    console.error('login throttle unavailable', error);
  }

  const usernameMatches = await safeEqual(username, env.ADMIN_USERNAME ?? '');
  const passwordMatches = await safeEqual(password, env.ADMIN_PASSWORD ?? '');
  if (!usernameMatches || !passwordMatches) {
    try {
      await recordFailure(env, ip);
    } catch (error) {
      console.error('failed to record login attempt', error);
    }
    return apiError(401, 'invalid_credentials', 'Invalid username or password.');
  }

  try {
    await clearFailures(env, ip);
  } catch (error) {
    console.error('failed to clear login attempts', error);
  }

  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    u: env.ADMIN_USERNAME ?? username,
    iat: now,
    exp: now + SESSION_TTL_SECONDS
  };
  const encoded = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await sign(encoded, env.SESSION_SECRET ?? '');
  const secure = new URL(request.url).protocol === 'https:';
  const response = json({ authenticated: true, username: payload.u });
  response.headers.append(
    'Set-Cookie',
    serializeCookie(SESSION_COOKIE, `${encoded}.${signature}`, {
      maxAge: SESSION_TTL_SECONDS,
      secure
    })
  );
  return response;
}

export async function handleLogout(request: Request, _env: Env): Promise<Response> {
  if (request.method !== 'POST') return apiError(405, 'method_not_allowed');
  const secure = new URL(request.url).protocol === 'https:';
  const response = json({ authenticated: false });
  response.headers.append('Set-Cookie', clearCookie(SESSION_COOKIE, secure));
  return response;
}

export async function handleSession(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'GET') return apiError(405, 'method_not_allowed');
  const session = await getAdminSession(request, env);
  return json(
    session
      ? { authenticated: true, username: session.username }
      : { authenticated: false },
    { headers: { 'cache-control': 'no-store' } }
  );
}
