import type { EdgeEnv, MediaManifest, ProjectMediaItem } from './types';

export const MANIFEST_KEY = '_manifest.json';

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function emptyManifest(): MediaManifest {
  return {
    updatedAt: new Date().toISOString(),
    projects: {},
  };
}

export async function readMediaManifest(env: EdgeEnv): Promise<MediaManifest> {
  if (!env.PORTFOLIO_MEDIA) return emptyManifest();

  try {
    const obj = await env.PORTFOLIO_MEDIA.get(MANIFEST_KEY);
    if (!obj) return emptyManifest();
    const parsed = (await obj.json<MediaManifest>()) || emptyManifest();
    if (!parsed.projects || typeof parsed.projects !== 'object') {
      return emptyManifest();
    }
    return parsed;
  } catch {
    return emptyManifest();
  }
}

export async function writeMediaManifest(
  env: EdgeEnv,
  manifest: MediaManifest
): Promise<void> {
  if (!env.PORTFOLIO_MEDIA) {
    throw new Error('Binding R2 PORTFOLIO_MEDIA no configurado.');
  }

  manifest.updatedAt = new Date().toISOString();
  await env.PORTFOLIO_MEDIA.put(MANIFEST_KEY, JSON.stringify(manifest, null, 2), {
    httpMetadata: {
      contentType: 'application/json; charset=utf-8',
      cacheControl: 'no-store',
    },
  });
}

export function sanitizeFilename(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || 'archivo';
}

export function detectMediaTypeFromMime(
  mimeType: string
): 'image' | 'video' | null {
  if (ALLOWED_IMAGE_TYPES.has(mimeType)) return 'image';
  if (ALLOWED_VIDEO_TYPES.has(mimeType)) return 'video';
  return null;
}

export function normalizeEmbedOrExternalUrl(rawUrl: string): {
  type: 'image' | 'video' | 'embed';
  url: string;
} | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube -> convert to privacy-enhanced embed
  if (host === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (videoId) {
      return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${videoId}` };
    }
  }

  if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname === '/watch') {
      const videoId = parsed.searchParams.get('v');
      if (videoId) {
        return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${videoId}` };
      }
    }
    if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/')) {
      const videoId = parsed.pathname.split('/')[2];
      if (videoId) {
        return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${videoId}` };
      }
    }
  }

  // Loom
  if (host === 'www.loom.com' || host === 'loom.com') {
    if (parsed.pathname.startsWith('/share/')) {
      const id = parsed.pathname.split('/')[2];
      if (id) {
        return { type: 'embed', url: `https://www.loom.com/embed/${id}` };
      }
    }
    if (parsed.pathname.startsWith('/embed/')) {
      return { type: 'embed', url: parsed.toString() };
    }
  }

  const lowerPath = parsed.pathname.toLowerCase();
  if (/\.(mp4|webm|mov)$/.test(lowerPath)) {
    return { type: 'video', url: parsed.toString() };
  }

  return { type: 'image', url: parsed.toString() };
}

export function setPrimaryItem(
  items: ProjectMediaItem[],
  primaryId: string
): ProjectMediaItem[] {
  return items.map((item) => ({
    ...item,
    isPrimary: item.id === primaryId,
  }));
}
