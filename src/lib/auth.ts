/**
 * Autenticación del panel: cuenta única (secreto ADMIN_PASSWORD),
 * sesiones aleatorias persistidas en D1 con expiración y revocación.
 */

export const SESSION_COOKIE = 'cs_admin_session';
const SESSION_HOURS = 12;

export interface AdminEnv {
  DB: D1Database;
  ADMIN_USER?: string;
  ADMIN_PASSWORD?: string;
}

export function adminConfigured(env: AdminEnv): boolean {
  return Boolean(env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length >= 12);
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

/** Comparación en tiempo constante para la contraseña. */
function safeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

export async function verifyAdminCredentials(env: AdminEnv, user: string, password: string): Promise<boolean> {
  if (!adminConfigured(env) || !env.ADMIN_PASSWORD) return false;
  const expectedUser = env.ADMIN_USER || 'admin';
  return safeEqual(user, expectedUser) && safeEqual(password, env.ADMIN_PASSWORD);
}

export async function createSession(env: AdminEnv): Promise<{ token: string; expiresAt: string }> {
  const token = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = await sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString();
  await env.DB.prepare('INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)')
    .bind(tokenHash, expiresAt)
    .run();
  // Limpieza oportunista de sesiones expiradas (sin cron).
  await env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(new Date().toISOString()).run();
  return { token, expiresAt };
}

export async function getSession(env: AdminEnv, token: string | undefined): Promise<boolean> {
  if (!token || token.length > 128) return false;
  const tokenHash = await sha256(token);
  const row = await env.DB.prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?')
    .bind(tokenHash)
    .first<{ expires_at: string }>();
  return Boolean(row && row.expires_at > new Date().toISOString());
}

export async function destroySession(env: AdminEnv, token: string | undefined): Promise<void> {
  if (!token) return;
  await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(token)).run();
}

export function readSessionCookie(request: Request): string | undefined {
  const cookie = request.headers.get('cookie') ?? '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function sessionCookie(token: string, expiresAt: string): string {
  const maxAge = Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}
