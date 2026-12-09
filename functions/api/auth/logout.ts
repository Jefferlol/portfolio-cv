import type { PagesFunctionContext } from '../../../src/lib/edge/types';
import {
  SESSION_COOKIE_NAME,
  buildCookie,
  isHttpsRequest,
  jsonResponse,
  verifySameOrigin,
} from '../../../src/lib/edge/auth';

export async function onRequestPost({ request }: PagesFunctionContext): Promise<Response> {
  if (!verifySameOrigin(request)) {
    return jsonResponse({ error: 'Origen no permitido.' }, 403);
  }

  const secure = isHttpsRequest(request);
  const clearSession = buildCookie(SESSION_COOKIE_NAME, '', {
    maxAge: 0,
    secure,
    httpOnly: true,
    sameSite: 'Lax',
  });

  return jsonResponse({ success: true }, 200, { 'Set-Cookie': clearSession });
}
