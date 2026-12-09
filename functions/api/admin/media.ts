import type { PagesFunctionContext, ProjectMediaItem } from '../../../src/lib/edge/types';
import {
  getAuthenticatedAdmin,
  jsonResponse,
  verifySameOrigin,
} from '../../../src/lib/edge/auth';
import {
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  detectMediaTypeFromMime,
  normalizeEmbedOrExternalUrl,
  readMediaManifest,
  sanitizeFilename,
  setPrimaryItem,
  verifyFileMagicBytes,
  writeMediaManifest,
} from '../../../src/lib/edge/media-store';

function generateId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function requireAdminWrite(request: Request, env: PagesFunctionContext['env']) {
  if (!verifySameOrigin(request)) {
    return { error: jsonResponse({ error: 'Origen no permitido.' }, 403) };
  }

  const user = await getAuthenticatedAdmin(request, env);
  if (!user) {
    return { error: jsonResponse({ error: 'No autorizado. Inicia sesión como administrador.' }, 401) };
  }

  if (!env.PORTFOLIO_MEDIA) {
    return {
      error: jsonResponse(
        { error: 'Bucket R2 PORTFOLIO_MEDIA no configurado en Cloudflare Pages.' },
        503
      ),
    };
  }

  return { user };
}

export async function onRequestPost({ request, env }: PagesFunctionContext): Promise<Response> {
  const auth = await requireAdminWrite(request, env);
  if ('error' in auth && auth.error) return auth.error;

  const contentType = request.headers.get('Content-Type') || '';
  const manifest = await readMediaManifest(env);

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const projectId = String(formData.get('projectId') || '').trim();
    const caption = String(formData.get('caption') || '').trim();
    const isPrimary = String(formData.get('isPrimary') || '') === 'true';
    const fileEntry = formData.get('file');

    if (!projectId || !/^[a-z0-9-]+$/i.test(projectId)) {
      return jsonResponse({ error: 'projectId inválido.' }, 400);
    }

    if (!fileEntry || typeof fileEntry === 'string') {
      return jsonResponse({ error: 'Archivo requerido en el campo file.' }, 400);
    }

    const file = fileEntry as File;
    const mediaType = detectMediaTypeFromMime(file.type);
    if (!mediaType) {
      return jsonResponse(
        {
          error:
            'Formato no soportado. Usa imágenes (JPG, PNG, WebP, GIF, AVIF) o videos (MP4, WebM, MOV).',
        },
        415
      );
    }

    const maxBytes = mediaType === 'image' ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      return jsonResponse(
        {
          error:
            mediaType === 'image'
              ? 'La imagen excede el límite de 10 MB.'
              : 'El video excede el límite de 50 MB.',
        },
        413
      );
    }

    const fileBuffer = await file.arrayBuffer();
    if (!verifyFileMagicBytes(fileBuffer, file.type)) {
      return jsonResponse(
        { error: 'La firma binaria del archivo no coincide con una imagen o video válido.' },
        415
      );
    }

    const safeName = sanitizeFilename(file.name);
    const id = generateId();
    const r2Key = `projects/${projectId}/${Date.now()}-${id}-${safeName}`;

    await env.PORTFOLIO_MEDIA!.put(r2Key, fileBuffer, {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        projectId,
        uploadedBy: auth.user.email,
      },
    });

    const newItem: ProjectMediaItem = {
      id,
      projectId,
      type: mediaType,
      url: `/api/media/${r2Key}`,
      r2Key,
      caption: caption || undefined,
      isPrimary,
      createdAt: new Date().toISOString(),
    };

    const existing = manifest.projects[projectId] || [];
    let updatedList = [...existing, newItem];
    if (isPrimary || updatedList.length === 1) {
      updatedList = setPrimaryItem(updatedList, newItem.id);
    }
    manifest.projects[projectId] = updatedList;
    await writeMediaManifest(env, manifest);

    return jsonResponse({ success: true, item: newItem, items: updatedList }, 201);
  }

  // JSON body: external URL or YouTube/Loom embed
  let body: {
    projectId?: string;
    url?: string;
    caption?: string;
    isPrimary?: boolean;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Cuerpo JSON inválido.' }, 400);
  }

  const projectId = (body.projectId || '').trim();
  const rawUrl = (body.url || '').trim();
  const caption = (body.caption || '').trim();
  const isPrimary = Boolean(body.isPrimary);

  if (!projectId || !/^[a-z0-9-]+$/i.test(projectId)) {
    return jsonResponse({ error: 'projectId inválido.' }, 400);
  }

  const normalized = normalizeEmbedOrExternalUrl(rawUrl);
  if (!normalized) {
    return jsonResponse(
      { error: 'URL inválida. Ingresa un enlace http/https válido (YouTube, Loom, MP4 o imagen).' },
      400
    );
  }

  const newItem: ProjectMediaItem = {
    id: generateId(),
    projectId,
    type: normalized.type,
    url: normalized.url,
    caption: caption || undefined,
    isPrimary,
    createdAt: new Date().toISOString(),
  };

  const existing = manifest.projects[projectId] || [];
  let updatedList = [...existing, newItem];
  if (isPrimary || updatedList.length === 1) {
    updatedList = setPrimaryItem(updatedList, newItem.id);
  }
  manifest.projects[projectId] = updatedList;
  await writeMediaManifest(env, manifest);

  return jsonResponse({ success: true, item: newItem, items: updatedList }, 201);
}

export async function onRequestPatch({ request, env }: PagesFunctionContext): Promise<Response> {
  const auth = await requireAdminWrite(request, env);
  if ('error' in auth && auth.error) return auth.error;

  let body: {
    projectId?: string;
    mediaId?: string;
    caption?: string;
    isPrimary?: boolean;
    direction?: 'up' | 'down';
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Cuerpo JSON inválido.' }, 400);
  }

  const projectId = (body.projectId || '').trim();
  const mediaId = (body.mediaId || '').trim();
  if (!projectId || !mediaId) {
    return jsonResponse({ error: 'projectId y mediaId son requeridos.' }, 400);
  }

  const manifest = await readMediaManifest(env);
  let items = [...(manifest.projects[projectId] || [])];
  const idx = items.findIndex((i) => i.id === mediaId);
  if (idx === -1) {
    return jsonResponse({ error: 'Elemento multimedia no encontrado.' }, 404);
  }

  if (typeof body.caption === 'string') {
    items[idx] = { ...items[idx], caption: body.caption.trim() || undefined };
  }

  if (body.isPrimary) {
    items = setPrimaryItem(items, mediaId);
  }

  if (body.direction === 'up' && idx > 0) {
    const tmp = items[idx - 1];
    items[idx - 1] = items[idx];
    items[idx] = tmp;
  } else if (body.direction === 'down' && idx < items.length - 1) {
    const tmp = items[idx + 1];
    items[idx + 1] = items[idx];
    items[idx] = tmp;
  }

  manifest.projects[projectId] = items;
  await writeMediaManifest(env, manifest);

  return jsonResponse({ success: true, items });
}

export async function onRequestDelete({ request, env }: PagesFunctionContext): Promise<Response> {
  const auth = await requireAdminWrite(request, env);
  if ('error' in auth && auth.error) return auth.error;

  let body: { projectId?: string; mediaId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Cuerpo JSON inválido.' }, 400);
  }

  const projectId = (body.projectId || '').trim();
  const mediaId = (body.mediaId || '').trim();
  if (!projectId || !mediaId) {
    return jsonResponse({ error: 'projectId y mediaId son requeridos.' }, 400);
  }

  const manifest = await readMediaManifest(env);
  const items = manifest.projects[projectId] || [];
  const target = items.find((i) => i.id === mediaId);
  if (!target) {
    return jsonResponse({ error: 'Elemento multimedia no encontrado.' }, 404);
  }

  if (target.r2Key) {
    await env.PORTFOLIO_MEDIA!.delete(target.r2Key);
  }

  let remaining = items.filter((i) => i.id !== mediaId);
  if (remaining.length > 0 && !remaining.some((i) => i.isPrimary)) {
    remaining = setPrimaryItem(remaining, remaining[0].id);
  }

  manifest.projects[projectId] = remaining;
  await writeMediaManifest(env, manifest);

  return jsonResponse({ success: true, items: remaining });
}
