export interface Kpi {
  value: string;
  label: string;
  detail: string;
}

/** Indicadores de gestión (KPIs) de mantenimiento de flotas — contenido propio. */
export const kpis: Kpi[] = [
  {
    value: 'MTBF',
    label: 'Tiempo medio entre fallas',
    detail: 'Mide la confiabilidad de la flota: cuánto pasa entre una falla y la siguiente.',
  },
  {
    value: 'MTTR',
    label: 'Tiempo medio de reparación',
    detail: 'Mide la agilidad del taller: cuánto tarda una unidad en volver a la calle.',
  },
  {
    value: 'MTBI',
    label: 'Tiempo medio entre intervenciones',
    detail: 'Cronometra la frecuencia real de las intervenciones planificadas.',
  },
  {
    value: 'Disponibilidad',
    label: 'Unidades disponibles',
    detail: 'Porcentaje de la flota lista para operar en cada momento.',
  },
  {
    value: 'Cumplimiento',
    label: 'Cumplimiento del plan',
    detail: 'Cuántas intervenciones se ejecutaron según lo planificado.',
  },
  {
    value: 'Paradas no planificadas',
    label: 'Paradas no programadas',
    detail: 'El indicador crítico: cada una de ellas es un costo operativo directo.',
  },
];

export interface PlanType {
  slug: 'preventivo' | 'correctivo' | 'predictivo';
  title: string;
  summary: string;
  items: string[];
}

export const planTypes: PlanType[] = [
  {
    slug: 'preventivo',
    title: 'Mantenimiento preventivo',
    summary:
      'La base del método: intervenciones programadas por tiempo o kilometraje que evitan la falla antes de que ocurra.',
    items: [
      'Planes por calendario y por kilometraje',
      'Checklists estandarizados por tipo de unidad',
      'Cronograma anual acordado con la flota',
      'Registro trazable de cada intervención',
    ],
  },
  {
    slug: 'correctivo',
    title: 'Mantenimiento correctivo',
    summary:
      'Respacción ágil y documentada ante fallas, con grúa propia y disponibilidad 24/7 para minimizar la parada.',
    items: [
      'Diagnóstico con escáner computarizado',
      'Reparación mecánica ligera y pesada',
      'Traslado propio con grúa',
      'Garantía postventa sobre la reparación',
    ],
  },
  {
    slug: 'predictivo',
    title: 'Mantenimiento predictivo',
    summary:
      'El siguiente nivel: indicadores, inspección y datos anticipan la falla antes de que interrumpa la operación.',
    items: [
      'Análisis de indicadores de desempeño',
      'Inspecciones programadas por criticidad',
      'Detección temprana de desgaste',
      'Priorización de intervenciones por impacto operativo',
    ],
  },
];

export interface MethodStep {
  step: string;
  title: string;
  detail: string;
}

export const methodSteps: MethodStep[] = [
  {
    step: '01',
    title: 'Diagnóstico de flota',
    detail:
      'Relevamiento de unidades, composición, uso real, historial de mantenimiento y puntos críticos.',
  },
  {
    step: '02',
    title: 'Diseño del plan',
    detail:
      'Planes preventivo, correctivo y predictivo a medida, con cronograma, checklists y KPIs acordados.',
  },
  {
    step: '03',
    title: 'Ejecución y control',
    detail:
      'Intervenciones en taller propio o en campo, con checklist de hasta 46 ítems y registro trazable.',
  },
  {
    step: '04',
    title: 'Medición y mejora',
    detail:
      'Informes periódicos, revisión de indicadores y ajuste continuo bajo TPM y Lean Service.',
  },
];
