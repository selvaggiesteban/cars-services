import type { APIRoute } from 'astro';
import { assertSameOrigin, jsonError, jsonOk } from '../../../lib/http';
import { clearSessionCookie, destroySession, readSessionCookie } from '../../../lib/auth';

export const POST: APIRoute = async ({ request, locals }) => {
  if (!assertSameOrigin(request)) return jsonError(403, 'CSRF_REJECTED', 'Origen no válido.');
  await destroySession(locals.runtime.env, readSessionCookie(request));
  return jsonOk(
    { authenticated: false },
    { headers: { 'Set-Cookie': clearSessionCookie(), 'Cache-Control': 'no-store' } },
  );
};
