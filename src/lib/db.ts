import type { LeadInput, TurnoInput } from './validate';

export interface LeadRow {
  id: number;
  tipo: string;
  empresa: string;
  cuit: string;
  contacto: string;
  email: string;
  telefono: string;
  unidades: number | null;
  flota: string;
  plan: string;
  mensaje: string;
  estado: string;
  notas_internas: string;
  created_at: string;
}

export interface TurnoRow {
  id: number;
  empresa: string;
  contacto: string;
  telefono: string;
  email: string;
  unidad: string;
  tipo_servicio: string;
  fecha_preferida: string;
  franja: string;
  mensaje: string;
  estado: string;
  notas_internas: string;
  created_at: string;
}

export async function insertLead(db: D1Database, lead: LeadInput): Promise<number> {
  const result = await db
    .prepare(
      `INSERT INTO leads (tipo, empresa, cuit, contacto, email, telefono, unidades, flota, plan, mensaje)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      lead.tipo,
      lead.empresa,
      lead.cuit,
      lead.contacto,
      lead.email,
      lead.telefono,
      lead.unidades,
      lead.flota,
      lead.plan,
      lead.mensaje,
    )
    .run();
  return Number(result.meta.last_row_id);
}

export async function insertTurno(db: D1Database, turno: TurnoInput): Promise<number> {
  const result = await db
    .prepare(
      `INSERT INTO turnos (empresa, contacto, telefono, email, unidad, tipo_servicio, fecha_preferida, franja, mensaje)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      turno.empresa,
      turno.contacto,
      turno.telefono,
      turno.email,
      turno.unidad,
      turno.tipoServicio,
      turno.fechaPreferida,
      turno.franja,
      turno.mensaje,
    )
    .run();
  return Number(result.meta.last_row_id);
}

export function csvEscape(value: unknown): string {
  const text = String(value ?? '');
  return /[",\n\r;]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv<T extends object>(rows: T[], columns: Array<keyof T & string>): string {
  const lines = [columns.join(',')];
  for (const row of rows) lines.push(columns.map((c) => csvEscape(row[c])).join(','));
  // BOM para que Excel abra UTF-8 correctamente
  return '﻿' + lines.join('\r\n');
}
