import { describe, expect, it } from 'vitest';
import { isBotHoneypot, isValidCuit, isValidEmail, validateLead, validateTurno } from '../src/lib/validate';
import { checklistGroups, checklistTotal } from '../src/data/checklist';

const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

const validLead = {
  tipo: 'cotizacion',
  empresa: 'Logística Sur SA',
  contacto: 'María Pérez',
  email: 'Maria@Empresa.com.ar',
  telefono: '(011) 4054-3922',
  cuit: '30-70727745-5',
  unidades: '12',
  flota: '8 utilitarios y 4 camiones',
  plan: 'integral',
  mensaje: 'Necesitamos un plan preventivo.',
};

const validTurno = {
  empresa: 'Logística Sur SA',
  contacto: 'María Pérez',
  telefono: '(011) 4054-3922',
  email: 'maria@empresa.com.ar',
  unidad: 'ab123cd',
  tipoServicio: 'frenos',
  fechaPreferida: tomorrow,
  franja: 'manana',
  mensaje: 'Ruido al frenar',
};

describe('validateLead', () => {
  it('acepta y normaliza una cotización válida', () => {
    const result = validateLead(validLead);
    expect(result.errors).toEqual([]);
    expect(result.data?.email).toBe('maria@empresa.com.ar');
    expect(result.data?.unidades).toBe(12);
  });

  it('rechaza email, CUIT y cantidad inválidos', () => {
    const result = validateLead({ ...validLead, email: 'mal', cuit: '30-00000000-0', unidades: '-2' });
    expect(result.data).toBeUndefined();
    expect(result.errors).toHaveLength(3);
  });

  it('permite CUIT vacío pero valida el dígito verificador cuando está presente', () => {
    expect(validateLead({ ...validLead, cuit: '' }).data).toBeDefined();
    expect(isValidCuit('30-70727745-5')).toBe(true);
    expect(isValidCuit('30-70727745-6')).toBe(false);
  });

  it('exige empresa en cotización pero no en contacto', () => {
    expect(validateLead({ ...validLead, empresa: '' }).errors).toContain('Ingresá el nombre de la empresa.');
    expect(validateLead({ ...validLead, tipo: 'contacto', empresa: '', mensaje: 'Consulta general' }).data).toBeDefined();
  });
});

describe('validateTurno', () => {
  it('acepta un turno válido y normaliza la patente', () => {
    const result = validateTurno(validTurno);
    expect(result.errors).toEqual([]);
    expect(result.data?.unidad).toBe('AB123CD');
  });

  it('rechaza fechas pasadas', () => {
    const result = validateTurno({ ...validTurno, fechaPreferida: '2020-01-01' });
    expect(result.errors).toContain('La fecha preferida no puede ser pasada.');
  });

  it('rechaza servicio y franja desconocidos', () => {
    const result = validateTurno({ ...validTurno, tipoServicio: 'hack', franja: 'noche' });
    expect(result.errors).toHaveLength(2);
  });
});

describe('helpers', () => {
  it('detecta honeypot completado', () => {
    expect(isBotHoneypot({ website: 'spam.example' })).toBe(true);
    expect(isBotHoneypot({ website: '' })).toBe(false);
  });

  it('valida emails', () => {
    expect(isValidEmail('ventas@hrg.com.ar')).toBe(true);
    expect(isValidEmail('sin-arroba')).toBe(false);
  });
});

describe('checklist', () => {
  it('contiene exactamente los 46 ítems publicados', () => {
    expect(checklistTotal).toBe(46);
  });

  it('agrupa ítems no vacíos', () => {
    expect(checklistGroups.length).toBeGreaterThan(8);
    expect(checklistGroups.every((group) => group.items.every((item) => item.trim().length > 3))).toBe(true);
  });
});
