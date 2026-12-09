import type { PagesFunctionContext } from '../../src/lib/edge/types';
import { jsonResponse } from '../../src/lib/edge/auth';
import { readMediaManifest } from '../../src/lib/edge/media-store';

export async function onRequestGet({ env }: PagesFunctionContext): Promise<Response> {
  const manifest = await readMediaManifest(env);
  return jsonResponse(manifest, 200, {
    'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
  });
}
