import type { APIRoute } from 'astro';
import { jsonOk } from '../../../lib/http';
import { getSession, readSessionCookie } from '../../../lib/auth';

export const GET: APIRoute = async ({ request, locals }) => {
  const authenticated = await getSession(locals.runtime.env, readSessionCookie(request));
  return jsonOk({ authenticated });
};
