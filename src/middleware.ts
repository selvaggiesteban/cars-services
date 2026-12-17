import { defineMiddleware } from 'astro:middleware';
import { getSession, readSessionCookie } from './lib/auth';

const CACHEABLE_PATHS = new Set(['/', '/servicios', '/mantenimiento', '/ventajas', '/contacto', '/academy']);
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function withHeaders(response: Response, extra: Record<string, string> = {}): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries({ ...SECURITY_HEADERS, ...extra })) headers.set(key, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, locals } = context;
  const path = url.pathname.replace(/\/$/, '') || '/';
  const isAdminPage = path.startsWith('/admin');
  const isAdminApi = path.startsWith('/api/admin');

  // Guardia del panel y sus APIs.
  if (isAdminPage || isAdminApi) {
    const authenticated = await getSession(locals.runtime.env, readSessionCookie(request));
    if (!authenticated && path !== '/admin/login') {
      if (isAdminApi) return Response.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'Sesión requerida.' } }, { status: 401 });
      return context.redirect(`/admin/login?next=${encodeURIComponent(path)}`);
    }
    if (authenticated && path === '/admin/login') return context.redirect('/admin');
    return withHeaders(await next(), { 'Cache-Control': 'no-store, private' });
  }

  if (path.startsWith('/api/')) return withHeaders(await next(), { 'Cache-Control': 'no-store' });

  // Cache edge solo para páginas públicas y de contenido estable.
  const cacheable = request.method === 'GET' && (CACHEABLE_PATHS.has(path) || path.startsWith('/academy/'));
  const cache = cacheable ? (caches as unknown as { default: Cache }).default : null;
  if (cache) {
    const cached = await cache.match(request);
    if (cached) return withHeaders(cached, { 'X-Cache': 'HIT' });
  }

  const response = await next();
  if (cache && response.status === 200 && response.headers.get('content-type')?.includes('text/html')) {
    const cacheResponse = withHeaders(response.clone(), {
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=60',
      'X-Cache': 'MISS',
    });
    locals.runtime.ctx.waitUntil(cache.put(request, cacheResponse.clone()));
    return cacheResponse;
  }

  return withHeaders(response);
});
