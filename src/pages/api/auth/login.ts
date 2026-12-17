import type { APIRoute } from 'astro';
import { assertSameOrigin, jsonError, jsonOk, readPayload } from '../../../lib/http';
import { adminConfigured, createSession, sessionCookie, verifyAdminCredentials } from '../../../lib/auth';
import { rateLimit } from '../../../lib/rate-limit';
import { verifyTurnstile } from '../../../lib/turnstile';

export const POST: APIRoute = async ({ request, locals, clientAddress }) => {
  const env = locals.runtime.env;
  if (!assertSameOrigin(request)) return jsonError(403, 'CSRF_REJECTED', 'Origen no válido.');
  if (!adminConfigured(env)) {
    return jsonError(503, 'ADMIN_UNCONFIGURED', 'El acceso administrativo todavía no fue configurado.');
  }

  const ip = request.headers.get('cf-connecting-ip') ?? clientAddress ?? 'unknown';
  // 5 intentos cada 15 minutos: frena fuerza bruta contra el login.
  const limit = await rateLimit(env.RATE_LIMIT, 'admin-login', ip, 5, 900);
  if (!limit.allowed) {
    return jsonError(429, 'RATE_LIMITED', 'Demasiados intentos. Esperá unos minutos antes de reintentar.');
  }

  try {
    const raw = await readPayload(request);
    const captcha = await verifyTurnstile(env, raw['cf-turnstile-response'] ?? '', ip);
    if (!captcha.success) return jsonError(400, 'TURNSTILE_FAILED', captcha.error ?? 'Verificación inválida.');

    const valid = await verifyAdminCredentials(env, raw.usuario ?? '', raw.password ?? '');
    if (!valid) return jsonError(401, 'INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos.');

    const session = await createSession(env);
    return jsonOk(
      { authenticated: true },
      { headers: { 'Set-Cookie': sessionCookie(session.token, session.expiresAt), 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('[api/auth/login]', error);
    return jsonError(500, 'INTERNAL_ERROR', 'No se pudo iniciar la sesión.');
  }
};
