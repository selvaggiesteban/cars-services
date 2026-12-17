/** Cloudflare Turnstile: widget + verificación server-side (siteverify). */

export const TURNSTILE_SITE_KEY_FALLBACK = ''; // se define por env TURNSTILE_SITE_KEY

export function turnstileEnabled(env: { TURNSTILE_ENABLED?: string }): boolean {
  return env.TURNSTILE_ENABLED === 'true';
}

export async function verifyTurnstile(
  env: { TURNSTILE_ENABLED?: string; TURNSTILE_SECRET_KEY?: string },
  token: string,
  ip: string | null,
): Promise<{ success: boolean; error?: string }> {
  if (!turnstileEnabled(env)) return { success: true };
  if (!env.TURNSTILE_SECRET_KEY) {
    // Fail-open controlado: sin secreto configurado no se bloquea al usuario, queda logueado.
    console.warn('[turnstile] TURNSTILE_SECRET_KEY no configurado; verificación omitida');
    return { success: true };
  }
  if (!token) return { success: false, error: 'Completá la verificación anti-spam.' };

  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) body.set('remoteip', ip);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    });
    const result = (await res.json()) as { success?: boolean };
    return result.success
      ? { success: true }
      : { success: false, error: 'La verificación anti-spam falló. Reintentá.' };
  } catch (error) {
    console.error('[turnstile] error de red en siteverify', error);
    return { success: false, error: 'No pudimos validar la verificación. Reintentá.' };
  }
}
