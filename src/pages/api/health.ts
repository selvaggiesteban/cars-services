import type { APIRoute } from 'astro';
import { jsonOk } from '../../lib/http';

export const GET: APIRoute = async ({ locals }) => {
  let database = 'not_configured';
  try {
    if (locals.runtime.env.DB) {
      await locals.runtime.env.DB.prepare('SELECT 1 AS ok').first();
      database = 'ok';
    }
  } catch {
    database = 'error';
  }

  return jsonOk({ service: 'cars-services', status: 'ok', database, timestamp: new Date().toISOString() });
};
