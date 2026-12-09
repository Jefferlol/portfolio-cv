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

export function verifyFileMagicBytes(buffer: ArrayBuffer, mimeType: string): boolean {
  const bytes = new Uint8Array(buffer.slice(0, 16));
  if (bytes.length < 4) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png':
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case 'image/gif':
      return (
        bytes[0] === 0x47 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x38
      );
    case 'image/webp':
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'image/avif':
    case 'video/mp4':
    case 'video/quicktime':
      return (
        bytes.length >= 8 &&
        bytes[4] === 0x66 &&
        bytes[5] === 0x74 &&
        bytes[6] === 0x79 &&
        bytes[7] === 0x70
      );
    case 'video/webm':
      return (
        bytes[0] === 0x1a &&
        bytes[1] === 0x45 &&
        bytes[2] === 0xdf &&
        bytes[3] === 0xa3
      );
    default:
      return false;
  }
}

function isDisallowedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.startsWith('[') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^0\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return true;
  }
  return false;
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

  if (parsed.protocol !== 'https:' || isDisallowedHost(parsed.hostname)) {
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
