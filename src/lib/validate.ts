/** Validadores puros (sin dependencias de Astro ni Workers) — testeables con Vitest. */

export interface LeadInput {
  tipo: 'cotizacion' | 'contacto';
  empresa: string;
  cuit: string;
  contacto: string;
  email: string;
  telefono: string;
  unidades: number | null;
  flota: string;
  plan: string;
  mensaje: string;
}

export interface TurnoInput {
  empresa: string;
  contacto: string;
  telefono: string;
  email: string;
  unidad: string;
  tipoServicio: string;
  fechaPreferida: string;
  franja: string;
  mensaje: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CUIT_RE = /^\d{2}-?\d{8}-?\d$/;
const PHONE_RE = /^[+()\d\s.-]{6,25}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const PLANES = ['preventivo', 'correctivo', 'predictivo', 'integral', 'no-se'] as const;
export const FRANJAS = ['manana', 'tarde', 'indistinto'] as const;
export const TIPOS_SERVICIO = [
  'service-preventivo',
  'diagnostico',
  'mecanica-general',
  'electricidad',
  'frenos',
  'suspension',
  'cubiertas',
  'aire-acondicionado',
  'chapa-pintura',
  'emergencia',
  'otro',
] as const;

function str(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= 120;
}

export function isValidPhone(value: string): boolean {
  return PHONE_RE.test(value);
}

/** CUIT argentino: formato XX-XXXXXXXX-X con dígito verificador (módulo 11). */
export function isValidCuit(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11 || !CUIT_RE.test(value.trim())) return false;
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((acc, w, i) => acc + w * Number(digits[i]), 0);
  const mod = 11 - (sum % 11);
  const check = mod === 11 ? 0 : mod === 10 ? 9 : mod;
  return check === Number(digits[10]);
}

export function validateLead(raw: Record<string, string>): { data?: LeadInput; errors: string[] } {
  const errors: string[] = [];
  const tipo = raw.tipo === 'contacto' ? 'contacto' : 'cotizacion';
  const empresa = str(raw.empresa, 120);
  const contacto = str(raw.contacto, 120);
  const email = str(raw.email, 120).toLowerCase();
  const telefono = str(raw.telefono, 40);
  const cuit = str(raw.cuit, 20);
  const mensaje = str(raw.mensaje, 2000);
  const plan = str(raw.plan, 30);
  const flota = str(raw.flota, 200);
  const unidadesRaw = str(raw.unidades, 6);
  const unidades = unidadesRaw ? Number(unidadesRaw) : null;

  if (tipo === 'cotizacion' && empresa.length < 2) errors.push('Ingresá el nombre de la empresa.');
  if (contacto.length < 2) errors.push('Ingresá un nombre de contacto.');
  if (!isValidEmail(email)) errors.push('Ingresá un email válido.');
  if (telefono && !isValidPhone(telefono)) errors.push('Ingresá un teléfono válido.');
  if (cuit && !isValidCuit(cuit)) errors.push('El CUIT no es válido (formato XX-XXXXXXXX-X).');
  if (plan && !PLANES.includes(plan as (typeof PLANES)[number])) errors.push('El plan elegido no es válido.');
  if (unidades !== null && (!Number.isInteger(unidades) || unidades < 1 || unidades > 100000)) {
    errors.push('La cantidad de unidades debe ser un número entero positivo.');
  }
  if (tipo === 'contacto' && mensaje.length < 5) errors.push('Contanos brevemente tu consulta.');

  if (errors.length) return { errors };
  return {
    errors,
    data: { tipo, empresa, cuit, contacto, email, telefono, unidades, flota, plan, mensaje },
  };
}

export function validateTurno(raw: Record<string, string>): { data?: TurnoInput; errors: string[] } {
  const errors: string[] = [];
  const data: TurnoInput = {
    empresa: str(raw.empresa, 120),
    contacto: str(raw.contacto, 120),
    telefono: str(raw.telefono, 40),
    email: str(raw.email, 120).toLowerCase(),
    unidad: str(raw.unidad, 40).toUpperCase(),
    tipoServicio: str(raw.tipoServicio, 40),
    fechaPreferida: str(raw.fechaPreferida, 10),
    franja: str(raw.franja, 20),
    mensaje: str(raw.mensaje, 2000),
  };

  if (data.contacto.length < 2) errors.push('Ingresá un nombre de contacto.');
  if (!isValidPhone(data.telefono)) errors.push('Ingresá un teléfono válido para coordinar el turno.');
  if (data.email && !isValidEmail(data.email)) errors.push('Ingresá un email válido.');
  if (!TIPOS_SERVICIO.includes(data.tipoServicio as (typeof TIPOS_SERVICIO)[number])) {
    errors.push('Elegí el tipo de servicio.');
  }
  if (!DATE_RE.test(data.fechaPreferida) || Number.isNaN(Date.parse(data.fechaPreferida))) {
    errors.push('Elegí una fecha preferida válida.');
  } else {
    const today = new Date().toISOString().slice(0, 10);
    if (data.fechaPreferida < today) errors.push('La fecha preferida no puede ser pasada.');
  }
  if (!FRANJAS.includes(data.franja as (typeof FRANJAS)[number])) errors.push('Elegí una franja horaria.');

  return errors.length ? { errors } : { errors, data };
}

/** Honeypot: los bots suelen completar el campo oculto "website". */
export function isBotHoneypot(raw: Record<string, string>): boolean {
  return str(raw.website, 200).length > 0;
}
