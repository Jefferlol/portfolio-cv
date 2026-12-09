import type { EdgeEnv } from './lib/edge/types';
import { jsonResponse } from './lib/edge/auth';
import {
  onRequestOptions as contactOptions,
  onRequestPost as contactPost,
} from '../functions/api/contact';
import { onRequestGet as projectsMediaGet } from '../functions/api/projects-media';
import { onRequestGet as mediaGet } from '../functions/api/media/[[path]]';
import { onRequestGet as authGoogleGet } from '../functions/api/auth/google';
import { onRequestGet as authCallbackGet } from '../functions/api/auth/callback';
import { onRequestPost as authLogoutPost } from '../functions/api/auth/logout';
import { onRequestGet as authMeGet } from '../functions/api/auth/me';
import {
  onRequestPost as adminMediaPost,
  onRequestPatch as adminMediaPatch,
  onRequestDelete as adminMediaDelete,
} from '../functions/api/admin/media';

function applySecurityHeaders(response: Response, pathname: string): Response {
  const headers = new Headers(response.headers);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');

  if (pathname.startsWith('/api/media/')) {
    headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
  }

  if (pathname.startsWith('/api/auth/') || pathname.startsWith('/api/admin/')) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    if (!headers.has('Cache-Control')) {
      headers.set('Cache-Control', 'no-store, private');
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handleRoute(request: Request, env: EdgeEnv): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (pathname.startsWith('/api/')) {
    if (pathname === '/api/contact') {
      if (method === 'OPTIONS') return contactOptions({ request, env });
      if (method === 'POST') return contactPost({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/projects-media') {
      if (method === 'GET') return projectsMediaGet({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname.startsWith('/api/media/')) {
      if (method === 'GET' || method === 'HEAD') {
        const path = decodeURIComponent(pathname.slice('/api/media/'.length));
        return mediaGet({ request, env, params: { path } });
      }
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/auth/google') {
      if (method === 'GET') return authGoogleGet({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/auth/callback') {
      if (method === 'GET') return authCallbackGet({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/auth/logout') {
      if (method === 'POST') return authLogoutPost({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/auth/me') {
      if (method === 'GET') return authMeGet({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    if (pathname === '/api/admin/media') {
      if (method === 'POST') return adminMediaPost({ request, env });
      if (method === 'PATCH') return adminMediaPatch({ request, env });
      if (method === 'DELETE') return adminMediaDelete({ request, env });
      return jsonResponse({ error: 'Método no permitido.' }, 405);
    }

    return jsonResponse({ error: 'Ruta API no encontrada.' }, 404);
  }

  if (env.ASSETS) {
    return env.ASSETS.fetch(request);
  }

  return new Response('Not Found', { status: 404 });
}

export default {
  async fetch(request: Request, env: EdgeEnv): Promise<Response> {
    const pathname = new URL(request.url).pathname;
    const response = await handleRoute(request, env);
    return applySecurityHeaders(response, pathname);
  },
};
