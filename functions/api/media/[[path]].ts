import type { PagesFunctionContext, R2Range } from '../../../src/lib/edge/types';

function parseByteRange(
  rangeHeader: string | null
): { r2Range: R2Range; start?: number; end?: number; suffix?: number } | null {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return null;

  if (!rawStart && rawEnd) {
    const suffix = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    return { r2Range: { suffix }, suffix };
  }

  const start = Number.parseInt(rawStart, 10);
  if (!Number.isFinite(start) || start < 0) return null;

  if (!rawEnd) {
    return { r2Range: { offset: start }, start };
  }

  const end = Number.parseInt(rawEnd, 10);
  if (!Number.isFinite(end) || end < start) return null;

  return {
    r2Range: { offset: start, length: end - start + 1 },
    start,
    end,
  };
}

export async function onRequestGet({
  request,
  env,
  params,
}: PagesFunctionContext): Promise<Response> {
  if (!env.PORTFOLIO_MEDIA) {
    return new Response('Almacenamiento R2 no configurado.', { status: 404 });
  }

  const rawPath = params?.path;
  const key = Array.isArray(rawPath) ? rawPath.join('/') : rawPath || '';

  if (!key || !key.startsWith('projects/') || key.includes('..')) {
    return new Response('Ruta multimedia inválida.', { status: 400 });
  }

  const parsedRange = parseByteRange(request.headers.get('Range'));
  const object = await env.PORTFOLIO_MEDIA.get(
    key,
    parsedRange ? { range: parsedRange.r2Range } : undefined
  );

  if (!object) {
    return new Response('Archivo no encontrado.', { status: 404 });
  }

  const headers = new Headers();
  headers.set('Content-Type', object.httpMetadata?.contentType || 'application/octet-stream');
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (object.httpEtag || object.etag) {
    headers.set('ETag', object.httpEtag || object.etag);
  }

  if (parsedRange && object.size > 0) {
    let start = 0;
    let end = object.size - 1;

    if (typeof parsedRange.suffix === 'number') {
      start = Math.max(0, object.size - parsedRange.suffix);
    } else if (typeof parsedRange.start === 'number') {
      start = parsedRange.start;
      if (typeof parsedRange.end === 'number') {
        end = Math.min(parsedRange.end, object.size - 1);
      }
    }

    if (start >= object.size || start > end) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${object.size}` },
      });
    }

    headers.set('Content-Range', `bytes ${start}-${end}/${object.size}`);
    headers.set('Content-Length', String(end - start + 1));

    return new Response(object.body, {
      status: 206,
      headers,
    });
  }

  headers.set('Content-Length', String(object.size));
  return new Response(object.body, {
    status: 200,
    headers,
  });
}
