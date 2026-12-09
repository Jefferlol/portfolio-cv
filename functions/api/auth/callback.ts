import type { PagesFunctionContext } from '../../../src/lib/edge/types';
import {
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  buildCookie,
  constantTimeEqual,
  getAdminEmail,
  isHttpsRequest,
  parseCookies,
  signAdminSession,
} from '../../../src/lib/edge/auth';

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function onRequestGet({ request, env }: PagesFunctionContext): Promise<Response> {
  const reqUrl = new URL(request.url);
  const secure = isHttpsRequest(request);

  const clearStateCookie = buildCookie(OAUTH_STATE_COOKIE_NAME, '', {
    maxAge: 0,
    secure,
    httpOnly: true,
    sameSite: 'Lax',
  });

  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.ADMIN_SESSION_SECRET) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${reqUrl.origin}/admin?error=oauth_not_configured`,
        'Set-Cookie': clearStateCookie,
      },
    });
  }

  const code = reqUrl.searchParams.get('code') || '';
  const state = reqUrl.searchParams.get('state') || '';
  const oauthError = reqUrl.searchParams.get('error') || '';

  if (oauthError || !code || !state) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${reqUrl.origin}/admin?error=oauth_cancelled`,
        'Set-Cookie': clearStateCookie,
      },
    });
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  const expectedState = cookies[OAUTH_STATE_COOKIE_NAME] || '';

  if (!expectedState || !constantTimeEqual(state, expectedState)) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${reqUrl.origin}/admin?error=invalid_state`,
        'Set-Cookie': clearStateCookie,
      },
    });
  }

  const callbackUrl = `${reqUrl.origin}/api/auth/callback`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: callbackUrl,
      grant_type: 'authorization_code',
    }),
  });

  const tokenData = (await tokenRes.json().catch(() => ({}))) as GoogleTokenResponse;
  if (!tokenRes.ok || !tokenData.access_token) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${reqUrl.origin}/admin?error=token_exchange_failed`,
        'Set-Cookie': clearStateCookie,
      },
    });
  }

  const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  const userInfo = (await userRes.json().catch(() => ({}))) as GoogleUserInfo;
  const adminEmail = getAdminEmail(env);

  if (
    !userRes.ok ||
    !userInfo.email ||
    userInfo.email_verified !== true ||
    userInfo.email.toLowerCase() !== adminEmail
  ) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${reqUrl.origin}/admin?error=unauthorized_email`,
        'Set-Cookie': clearStateCookie,
      },
    });
  }

  const sessionToken = await signAdminSession(
    {
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
    },
    env.ADMIN_SESSION_SECRET
  );

  const sessionCookie = buildCookie(SESSION_COOKIE_NAME, encodeURIComponent(sessionToken), {
    maxAge: 60 * 60 * 24 * 7,
    secure,
    httpOnly: true,
    sameSite: 'Lax',
  });

  const headers = new Headers();
  headers.set('Location', `${reqUrl.origin}/admin`);
  headers.set('Cache-Control', 'no-store');
  headers.append('Set-Cookie', clearStateCookie);
  headers.append('Set-Cookie', sessionCookie);

  return new Response(null, { status: 302, headers });
}
