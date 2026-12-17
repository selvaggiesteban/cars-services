/** Envelope estándar de la API (mismo patrón que los demás proyectos del autor). */

export interface ApiError {
  code: string;
  message: string;
}

export function jsonOk<T>(data: T, init: ResponseInit = {}, meta?: Record<string, unknown>): Response {
  return Response.json(
    { ok: true, data, ...(meta ? { meta } : {}) },
    { headers: { 'Cache-Control': 'no-store' }, ...init },
  );
}

export function jsonError(status: number, code: string, message: string, details?: string[]): Response {
  return Response.json(
    { ok: false, error: { code, message, ...(details?.length ? { details } : {}) } },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

/** Acepta JSON o application/x-www-form-urlencoded / multipart (formularios HTML). */
export async function readPayload(request: Request): Promise<Record<string, string>> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') throw new Error('INVALID_JSON');
    return Object.fromEntries(
      Object.entries(body as Record<string, unknown>).map(([k, v]) => [k, String(v ?? '')]),
    );
  }
  const form = await request.formData().catch(() => null);
  if (!form) throw new Error('INVALID_PAYLOAD');
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

/** Verificación CSRF por Origin para mutaciones (cuando el navegador envía Origin). */
export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  return origin === new URL(request.url).origin;
}
