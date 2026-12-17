import type { APIRoute } from 'astro';
import { assertSameOrigin, jsonError, jsonOk, readPayload } from '../../../../lib/http';
import { getSession, readSessionCookie } from '../../../../lib/auth';

const resources = {
  leads: { table: 'leads', states: ['nuevo', 'contactado', 'cerrado'] },
  turnos: { table: 'turnos', states: ['pendiente', 'confirmado', 'atendido', 'cancelado'] },
} as const;

export const PATCH: APIRoute = async ({ request, locals, params }) => {
  const env = locals.runtime.env;
  if (!(await getSession(env, readSessionCookie(request)))) {
    return jsonError(401, 'UNAUTHORIZED', 'Sesión administrativa requerida.');
  }
  if (!assertSameOrigin(request)) return jsonError(403, 'CSRF_REJECTED', 'Origen no válido.');

  const resource = resources[params.resource as keyof typeof resources];
  const id = Number(params.id);
  if (!resource || !Number.isInteger(id) || id < 1) return jsonError(404, 'NOT_FOUND', 'Registro no encontrado.');

  try {
    const raw = await readPayload(request);
    const estado = raw.estado;
    const notas = typeof raw.notas_internas === 'string' ? raw.notas_internas.trim().slice(0, 4000) : undefined;
    if (estado && !resource.states.includes(estado as never)) {
      return jsonError(400, 'VALIDATION_ERROR', 'El estado indicado no es válido.');
    }
    if (!estado && notas === undefined) return jsonError(400, 'VALIDATION_ERROR', 'No hay cambios para guardar.');

    const result = await env.DB.prepare(
      `UPDATE ${resource.table}
       SET estado = COALESCE(?, estado), notas_internas = COALESCE(?, notas_internas)
       WHERE id = ?`,
    ).bind(estado || null, notas ?? null, id).run();

    if (!result.meta.changes) return jsonError(404, 'NOT_FOUND', 'Registro no encontrado.');
    return jsonOk({ id, updated: true });
  } catch (error) {
    console.error('[api/admin] PATCH', error);
    return jsonError(500, 'INTERNAL_ERROR', 'No se pudieron guardar los cambios.');
  }
};
