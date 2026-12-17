import type { APIRoute } from 'astro';
import { assertSameOrigin, jsonError, jsonOk, readPayload } from '../../lib/http';
import { isBotHoneypot, validateTurno } from '../../lib/validate';
import { rateLimit } from '../../lib/rate-limit';
import { verifyTurnstile } from '../../lib/turnstile';
import { insertTurno, toCsv, type TurnoRow } from '../../lib/db';
import { notifyLead } from '../../lib/email';
import { getSession, readSessionCookie } from '../../lib/auth';

export const POST: APIRoute = async ({ request, locals, clientAddress }) => {
  const env = locals.runtime.env;
  if (!assertSameOrigin(request)) return jsonError(403, 'CSRF_REJECTED', 'Origen de la solicitud no válido.');

  try {
    const raw = await readPayload(request);
    if (isBotHoneypot(raw)) return jsonOk({ received: true });

    const ip = request.headers.get('cf-connecting-ip') ?? clientAddress ?? 'unknown';
    const limit = await rateLimit(env.RATE_LIMIT, 'turnos', ip, 5, 600);
    if (!limit.allowed) {
      return jsonError(429, 'RATE_LIMITED', `Demasiadas solicitudes. Reintentá en ${limit.retryAfterSeconds} segundos.`);
    }

    const captcha = await verifyTurnstile(env, raw['cf-turnstile-response'] ?? '', ip);
    if (!captcha.success) return jsonError(400, 'TURNSTILE_FAILED', captcha.error ?? 'Verificación anti-spam inválida.');

    const { data, errors } = validateTurno(raw);
    if (!data) return jsonError(400, 'VALIDATION_ERROR', 'Revisá los datos ingresados.', errors);

    const id = await insertTurno(env.DB, data);
    await notifyLead(env, {
      subject: `[Turno #${id}] ${data.unidad || data.contacto} — ${data.fechaPreferida}`,
      title: 'Nueva solicitud de turno',
      rows: [
        ['ID', String(id)],
        ['Empresa', data.empresa],
        ['Contacto', data.contacto],
        ['Teléfono', data.telefono],
        ['Email', data.email],
        ['Unidad', data.unidad],
        ['Servicio', data.tipoServicio],
        ['Fecha preferida', data.fechaPreferida],
        ['Franja', data.franja],
        ['Comentarios', data.mensaje],
      ],
      note: 'Turno pendiente de confirmación. Gestionarlo desde el panel administrativo.',
    });

    return jsonOk({ id, message: 'Solicitud de turno recibida correctamente.' }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && ['INVALID_JSON', 'INVALID_PAYLOAD'].includes(error.message)) {
      return jsonError(400, error.message, 'El cuerpo de la solicitud no es válido.');
    }
    console.error('[api/turnos] POST', error);
    return jsonError(500, 'INTERNAL_ERROR', 'No pudimos registrar el turno. Reintentá en unos minutos.');
  }
};

export const GET: APIRoute = async ({ request, locals, url }) => {
  const env = locals.runtime.env;
  if (!(await getSession(env, readSessionCookie(request)))) {
    return jsonError(401, 'UNAUTHORIZED', 'Sesión administrativa requerida.');
  }

  try {
    const format = url.searchParams.get('format');
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
    const limit = format === 'csv' ? 10000 : Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 50));
    const offset = (page - 1) * limit;
    const estado = url.searchParams.get('estado');
    const allowedStates = ['pendiente', 'confirmado', 'atendido', 'cancelado'];
    const where = estado && allowedStates.includes(estado) ? 'WHERE estado = ?' : '';
    const bindings = estado && where ? [estado, limit, offset] : [limit, offset];

    const { results } = await env.DB.prepare(
      `SELECT * FROM turnos ${where} ORDER BY fecha_preferida ASC, created_at DESC LIMIT ? OFFSET ?`,
    ).bind(...bindings).all<TurnoRow>();

    if (format === 'csv') {
      return new Response(toCsv(results, ['id', 'empresa', 'contacto', 'telefono', 'email', 'unidad', 'tipo_servicio', 'fecha_preferida', 'franja', 'mensaje', 'estado', 'notas_internas', 'created_at']), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="turnos-${new Date().toISOString().slice(0, 10)}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    const countQuery = await env.DB.prepare(`SELECT COUNT(*) AS total FROM turnos ${where}`)
      .bind(...(estado && where ? [estado] : []))
      .first<{ total: number }>();
    const total = Number(countQuery?.total ?? 0);

    return jsonOk(results, {}, { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) {
    console.error('[api/turnos] GET', error);
    return jsonError(500, 'INTERNAL_ERROR', 'No se pudieron obtener los turnos.');
  }
};
