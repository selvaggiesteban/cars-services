import { describe, expect, it } from 'vitest';
import { csvEscape, toCsv } from '../src/lib/db';
import { assertSameOrigin, jsonError, jsonOk } from '../src/lib/http';

describe('API envelope', () => {
  it('serializa respuestas correctas', async () => {
    const response = jsonOk({ id: 7 });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, data: { id: 7 } });
  });

  it('serializa errores con código y detalles', async () => {
    const response = jsonError(400, 'VALIDATION_ERROR', 'Revisá los datos.', ['Email inválido']);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      ok: false,
      error: { code: 'VALIDATION_ERROR', message: 'Revisá los datos.', details: ['Email inválido'] },
    });
  });

  it('valida Origin cuando está presente', () => {
    expect(assertSameOrigin(new Request('https://cars-services.pages.dev/api/leads', { headers: { origin: 'https://cars-services.pages.dev' } }))).toBe(true);
    expect(assertSameOrigin(new Request('https://cars-services.pages.dev/api/leads', { headers: { origin: 'https://evil.example' } }))).toBe(false);
  });
});

describe('CSV', () => {
  it('escapa comillas, comas y saltos de línea', () => {
    expect(csvEscape('ACME, SA')).toBe('"ACME, SA"');
    expect(csvEscape('Dijo "hola"')).toBe('"Dijo ""hola"""');
  });

  it('genera encabezado y filas con BOM UTF-8', () => {
    const csv = toCsv([{ id: 1, empresa: 'ACME' }], ['id', 'empresa']);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('id,empresa\r\n1,ACME');
  });
});
