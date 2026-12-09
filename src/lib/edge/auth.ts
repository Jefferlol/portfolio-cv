import type { EdgeEnv } from './types';

export const DEFAULT_ADMIN_EMAIL = 'jeffersonzambrano777@gmail.com';
export const SESSION_COOKIE_NAME = 'admin_session';
export const OAUTH_STATE_COOKIE_NAME = 'oauth_state';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminUser {
  email: string;
  name?: string;
  picture?: string;
  provider: 'google' | 'cloudflare-access';
}

interface SessionPayload {
  email: string;
  name?: string;
  picture?: string;
  provider: 'google';
  exp: number;
}

export function getAdminEmail(env: EdgeEnv): string {
  return (env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export function getAuthConfigStatus(env: EdgeEnv) {
  return {
    googleConfigured: Boolean(
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.ADMIN_SESSION_SECRET
    ),
    cloudflareAccessConfigured: Boolean(env.CF_ACCESS_TEAM_DOMAIN && env.CF_ACCESS_AUD),
    r2Configured: Boolean(env.PORTFOLIO_MEDIA),
    adminEmail: getAdminEmail(env),
  };
}

export function isHttpsRequest(request: Request): boolean {
  const url = new URL(request.url);
  if (url.protocol === 'https:') return true;
  const proto = request.headers.get('x-forwarded-proto');
  return proto === 'https';
}

export function buildCookie(
  name: string,
  value: string,
  options: { maxAge?: number; secure?: boolean; httpOnly?: boolean; sameSite?: 'Lax' | 'Strict' } = {}
): string {
  const parts = [`${name}=${value}`, 'Path=/'];
  if (options.httpOnly !== false) parts.push('HttpOnly');
  parts.push(`SameSite=${options.sameSite ?? 'Lax'}`);
  if (typeof options.maxAge === 'number') parts.push(`Max-Age=${options.maxAge}`);
  if (options.secure) parts.push('Secure');
  return parts.join('; ');
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < data.length; i++) {
    binary += String.fromCharCode(data[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const keyBytes = new TextEncoder().encode(secret);
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signAdminSession(
  user: { email: string; name?: string; picture?: string },
  secret: string
): Promise<string> {
  const payload: SessionPayload = {
    email: user.email.toLowerCase(),
    name: user.name,
    picture: user.picture,
    provider: 'google',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = base64UrlEncode(new Uint8Array(sigBuffer));
  return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminSession(
  token: string,
  secret: string,
  expectedEmail: string
): Promise<AdminUser | null> {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return null;

  try {
    const key = await importHmacKey(secret);
    const sigBytes = base64UrlDecode(sigB64);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(payloadB64)
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlDecode(payloadB64));
    const payload = JSON.parse(payloadJson) as SessionPayload;

    if (!payload.email || typeof payload.exp !== 'number') return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (payload.email.toLowerCase() !== expectedEmail.toLowerCase()) return null;

    return {
      email: payload.email.toLowerCase(),
      name: payload.name,
      picture: payload.picture,
      provider: 'google',
    };
  } catch {
    return null;
  }
}

interface JwkKey extends JsonWebKey {
  kid?: string;
}

interface JwksResponse {
  keys?: JwkKey[];
}

interface CfJwtHeader {
  kid?: string;
  alg?: string;
}

interface CfJwtPayload {
  email?: string;
  aud?: string | string[];
  exp?: number;
  name?: string;
}

export async function verifyCloudflareAccessJwt(
  request: Request,
  env: EdgeEnv
): Promise<AdminUser | null> {
  if (!env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD) return null;

  const cookies = parseCookies(request.headers.get('Cookie'));
  const token =
    request.headers.get('Cf-Access-Jwt-Assertion') || cookies['CF_Authorization'] || '';
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0]))) as CfJwtHeader;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1]))) as CfJwtPayload;

    if (header.alg && header.alg !== 'RS256') return null;
    if (!payload.email || typeof payload.exp !== 'number') return null;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return null;

    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud || ''];
    if (!audiences.includes(env.CF_ACCESS_AUD)) return null;

    const adminEmail = getAdminEmail(env);
    if (payload.email.toLowerCase() !== adminEmail) return null;

    const domain = env.CF_ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//, '').replace(/\/+$/, '');
    const certsRes = await fetch(`https://${domain}/cdn-cgi/access/certs`);
    if (!certsRes.ok) return null;

    const jwks = (await certsRes.json()) as JwksResponse;
    const keys = jwks.keys || [];
    const candidateKeys = header.kid
      ? keys.filter((k) => k.kid === header.kid)
      : keys.filter((k) => k.kty === 'RSA');

    const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = base64UrlDecode(parts[2]);

    for (const jwk of candidateKeys) {
      const cryptoKey = await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
      );
      const ok = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        cryptoKey,
        signature,
        signedData
      );
      if (ok) {
        return {
          email: payload.email.toLowerCase(),
          name: payload.name || 'Cloudflare Access Admin',
          provider: 'cloudflare-access',
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(
  request: Request,
  env: EdgeEnv
): Promise<AdminUser | null> {
  const adminEmail = getAdminEmail(env);

  // 1. Check Cloudflare Zero Trust Access JWT if configured
  const cfUser = await verifyCloudflareAccessJwt(request, env);
  if (cfUser) return cfUser;

  // 2. Check signed Google OAuth session cookie
  if (!env.ADMIN_SESSION_SECRET) return null;
  const cookies = parseCookies(request.headers.get('Cookie'));
  const sessionToken = cookies[SESSION_COOKIE_NAME];
  if (!sessionToken) return null;

  return verifyAdminSession(sessionToken, env.ADMIN_SESSION_SECRET, adminEmail);
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try {
    const reqUrl = new URL(request.url);
    return origin === reqUrl.origin;
  } catch {
    return false;
  }
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}
