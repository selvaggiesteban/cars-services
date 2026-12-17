const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Argentina/Buenos_Aires',
});

const dateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Argentina/Buenos_Aires',
});

export function formatDate(value: string): string {
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
}

export const serviceLabels: Record<string, string> = {
  'service-preventivo': 'Service preventivo',
  diagnostico: 'Diagnóstico / escáner',
  'mecanica-general': 'Mecánica general',
  electricidad: 'Electricidad',
  frenos: 'Frenos',
  suspension: 'Suspensión',
  cubiertas: 'Cubiertas',
  'aire-acondicionado': 'Aire acondicionado',
  'chapa-pintura': 'Chapa y pintura',
  emergencia: 'Emergencia',
  otro: 'Otro',
};

export const planLabels: Record<string, string> = {
  preventivo: 'Preventivo',
  correctivo: 'Correctivo',
  predictivo: 'Predictivo',
  integral: 'Gestión integral',
  'no-se': 'Necesita asesoramiento',
};
