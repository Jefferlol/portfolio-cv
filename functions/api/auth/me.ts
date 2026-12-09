import type { PagesFunctionContext } from '../../../src/lib/edge/types';
import {
  getAuthConfigStatus,
  getAuthenticatedAdmin,
  jsonResponse,
} from '../../../src/lib/edge/auth';

export async function onRequestGet({ request, env }: PagesFunctionContext): Promise<Response> {
  const user = await getAuthenticatedAdmin(request, env);
  const config = getAuthConfigStatus(env);

  return jsonResponse({
    authenticated: Boolean(user),
    user,
    config,
  });
}
