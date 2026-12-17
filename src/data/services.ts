export interface ServiceCategory {
  slug: string;
  title: string;
  summary: string;
  items: string[];
}

export const services: ServiceCategory[] = [
  {
    slug: 'ingenieria',
    title: 'Ingeniería y método',
    summary:
      'Diseño de planes a medida, indicadores de gestión y reportes para tomar decisiones con datos.',
    items: [
      'Planes de mantenimiento diseñados a medida por tipo de unidad y uso',
      'Definición de indicadores de gestión (KPIs) y objetivos acordados',
      'Informes detallados del estado de la flota',
      'Consultoría logística y de procesos',
      'Capacitación al personal operativo y de gestión',
    ],
  },
  {
    slug: 'mecanica',
    title: 'Mantenimiento y acción mecánica',
    summary:
      'Taller con mecánica ligera y pesada, diagnóstico computarizado y todos los sistemas de la unidad.',
    items: [
      'Inspecciones con checklists estandarizados (hasta 46 ítems de verificación)',
      'Mecánica ligera y pesada',
      'Motores, cajas de cambio, frenos, suspensión, tren delantero y transmisión',
      'Electricidad y diagnóstico con escáner computarizado',
      'Cerrajería, aire acondicionado y climatización',
      'Cubiertas, escapes, chapa y pintura',
      'Lubricación y filtros',
    ],
  },
  {
    slug: 'adicionales',
    title: 'Servicios adicionales y ventajas',
    summary:
      'Todo lo que sostiene la operación: emergencias, logística, documentación y facturación.',
    items: [
      'Atención de emergencias 24/7',
      'Traslado propio con servicio de grúa',
      'Retiro y entrega puerta a puerta de vehículos corporativos',
      'Acceso a repuestos y seguimiento de documentación y vencimientos',
      'Capacitación al personal',
      'Facturación consolidada',
      'Informes periódicos: mensuales, trimestrales, semestrales y anuales',
      'Cuentas corrientes de hasta 60 días',
      'Garantías postventa de hasta 10.000 km',
    ],
  },
];
