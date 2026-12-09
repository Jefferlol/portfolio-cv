import type { PagesFunctionContext } from '../../../src/lib/edge/types';
import {
  OAUTH_STATE_COOKIE_NAME,
  base64UrlEncode,
  buildCookie,
  isHttpsRequest,
} from '../../../src/lib/edge/auth';

export async function onRequestGet({ request, env }: PagesFunctionContext): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.ADMIN_SESSION_SECRET) {
    const redirectUrl = new URL('/admin?error=oauth_not_configured', request.url);
    return Response.redirect(redirectUrl.toString(), 302);
  }

  const stateBytes = new Uint8Array(24);
  crypto.getRandomValues(stateBytes);
  const state = base64UrlEncode(stateBytes);

  const reqUrl = new URL(request.url);
  const callbackUrl = `${reqUrl.origin}/api/auth/callback`;

  const googleUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  googleUrl.searchParams.set('redirect_uri', callbackUrl);
  googleUrl.searchParams.set('response_type', 'code');
  googleUrl.searchParams.set('scope', 'openid email profile');
  googleUrl.searchParams.set('state', state);
  googleUrl.searchParams.set('prompt', 'select_account');

  const secure = isHttpsRequest(request);
  const stateCookie = buildCookie(OAUTH_STATE_COOKIE_NAME, encodeURIComponent(state), {
    maxAge: 600,
    secure,
    httpOnly: true,
    sameSite: 'Lax',
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: googleUrl.toString(),
      'Set-Cookie': stateCookie,
      'Cache-Control': 'no-store',
    },
  });
}
