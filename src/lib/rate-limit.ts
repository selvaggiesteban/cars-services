/**
 * Rate-limit por IP sobre Workers KV.
 * KV es eventual-consistente: frena spam básico, no es seguridad fuerte
 * (Turnstile complementa la protección de los formularios públicos).
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export async function rateLimit(
  kv: KVNamespace | undefined,
  key: string,
  ip: string,
  limit = 5,
  windowSeconds = 600,
): Promise<RateLimitResult> {
  if (!kv) return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  const safeIp = ip.replace(/[^a-zA-Z0-9:._-]/g, '').slice(0, 64) || 'unknown';
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const kvKey = `rl:${key}:${safeIp}:${bucket}`;

  try {
    const current = Number((await kv.get(kvKey)) ?? '0');
    if (current >= limit) {
      const retryAfterSeconds = windowSeconds - Math.floor(Date.now() / 1000) % windowSeconds;
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }
    await kv.put(kvKey, String(current + 1), { expirationTtl: windowSeconds * 2 });
    return { allowed: true, remaining: limit - current - 1, retryAfterSeconds: 0 };
  } catch (error) {
    console.error('[rate-limit] KV no disponible', error);
    return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  }
}
