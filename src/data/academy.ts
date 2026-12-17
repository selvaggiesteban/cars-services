/** HRG Academy — contenidos técnicos propios sobre gestión de flotas. */

export interface AcademyArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  publishedAt: string;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
}

export const articles: AcademyArticle[] = [
  {
    slug: 'mtbf-mttr-disponibilidad',
    title: 'MTBF, MTTR y disponibilidad: los tres números que gobiernan una flota',
    excerpt:
      'Qué mide cada indicador, cómo se calcula y por qué mirarlos juntos cambia la manera de decidir el mantenimiento.',
    category: 'KPIs',
    readMinutes: 6,
    publishedAt: '2026-12-01',
    sections: [
      {
        heading: 'Por qué medir antes de decidir',
        paragraphs: [
          'Una flota sin indicadores se gestiona por intuición: se repara cuando algo se rompe y se discute el presupuesto sin datos comunes. Tres métricas simples ordenan esa conversación: MTBF, MTTR y disponibilidad.',
          'No compiten entre sí. El MTBF habla de confiabilidad, el MTTR de capacidad de respuesta y la disponibilidad del resultado que le importa al negocio: tener unidades listas para trabajar.',
        ],
      },
      {
        heading: 'MTBF: tiempo medio entre fallas',
        paragraphs: [
          'Se calcula dividiendo las horas o kilómetros de operación por la cantidad de fallas ocurridas en el período. Si el valor sube, las unidades fallan menos seguido.',
          'Conviene segmentarlo por modelo, antigüedad y tipo de uso: un promedio general puede esconder un grupo pequeño de unidades que concentra la mayoría de los problemas.',
        ],
        bullets: [
          'Operación total: 8.000 horas',
          'Fallas registradas: 20',
          'MTBF: 400 horas entre fallas',
        ],
      },
      {
        heading: 'MTTR: tiempo medio de reparación',
        paragraphs: [
          'Es el tiempo promedio desde que una unidad queda fuera de servicio hasta que vuelve a estar disponible. Incluye diagnóstico, espera de repuestos, reparación y pruebas, no solo las horas de mano de obra.',
          'Para reducirlo sirven los diagnósticos estandarizados, el stock de repuestos críticos, la grúa propia y una aprobación de presupuestos ágil.',
        ],
      },
      {
        heading: 'Disponibilidad: la métrica del negocio',
        paragraphs: [
          'Una aproximación habitual es disponibilidad = MTBF / (MTBF + MTTR). Mejorar solo uno de los dos factores ya produce un impacto; trabajar ambos multiplica el resultado.',
          'El seguimiento debe complementarse con el cumplimiento del plan preventivo y las paradas no planificadas. Así se distingue si la mejora viene del método o simplemente de un mes con menos uso.',
        ],
      },
    ],
  },
  {
    slug: 'plan-preventivo-por-kilometraje',
    title: 'Cómo armar un plan preventivo por kilometraje sin inmovilizar de más',
    excerpt:
      'Una guía práctica para definir intervalos, agrupar tareas y coordinar servicios sin sacrificar disponibilidad.',
    category: 'Guías',
    readMinutes: 7,
    publishedAt: '2026-11-20',
    sections: [
      {
        heading: 'Empezar por el uso real',
        paragraphs: [
          'El manual del fabricante es el punto de partida, no el plan terminado. Un vehículo urbano con arranques frecuentes no exige lo mismo que uno de ruta, aunque tengan igual modelo y kilometraje.',
          'Antes de fijar intervalos conviene relevar recorridos, carga, tiempos al ralentí, antigüedad e historial de fallas. Ese diagnóstico evita tanto el mantenimiento insuficiente como los services innecesarios.',
        ],
      },
      {
        heading: 'Agrupar intervenciones',
        paragraphs: [
          'Cada ingreso al taller tiene un costo logístico: coordinación, traslado y tiempo fuera de servicio. Agrupar tareas compatibles en una misma visita reduce esas paradas.',
        ],
        bullets: [
          'Agrupar lubricación, filtros e inspección general.',
          'Aprovechar el service para revisar frenos, cubiertas y suspensión.',
          'Programar documentación y vencimientos en el mismo calendario.',
          'Reservar repuestos antes de retirar la unidad de circulación.',
        ],
      },
      {
        heading: 'Planificar con ventanas de tolerancia',
        paragraphs: [
          'Un plan útil no exige que todas las unidades ingresen el mismo día exacto. Definir una ventana anterior al límite permite ordenar la agenda según rutas y demanda.',
          'La excepción debe quedar registrada: si un servicio se posterga, tiene que existir una nueva fecha, un responsable y una evaluación de riesgo.',
        ],
      },
      {
        heading: 'Cerrar el ciclo con datos',
        paragraphs: [
          'Después de cada intervención hay que registrar kilometraje, tareas, repuestos, observaciones y próxima acción. Ese historial alimenta el plan predictivo y evita repetir diagnósticos.',
          'El indicador mínimo de control es el cumplimiento del plan: servicios ejecutados en fecha sobre servicios programados.',
        ],
      },
    ],
  },
  {
    slug: 'checklist-inspeccion-flota',
    title: 'Checklists de inspección: cómo lograr que no sean solo un formulario',
    excerpt:
      'Criterios para diseñar una inspección útil, registrar hallazgos y convertirlos en acciones de mantenimiento.',
    category: 'Buenas prácticas',
    readMinutes: 5,
    publishedAt: '2026-11-05',
    sections: [
      {
        heading: 'Un buen ítem es observable',
        paragraphs: [
          '“Revisar frenos” deja demasiado librado a interpretación. Es mejor separar espesor de pastillas, estado de discos, nivel de líquido y comportamiento en frenado.',
          'La inspección debe poder responderse de forma consistente por distintas personas: conforme, requiere atención o fuera de servicio, con espacio para evidencia cuando hace falta.',
        ],
      },
      {
        heading: 'Ordenar por sistemas y criticidad',
        paragraphs: [
          'Agrupar por motor, frenos, suspensión, electricidad, cubiertas y documentación hace el recorrido más rápido y reduce omisiones.',
          'No todos los hallazgos tienen el mismo peso. Una luz quemada y una pérdida de líquido de frenos no pueden generar la misma acción: el checklist debe distinguir qué permite operar y qué exige inmovilizar.',
        ],
      },
      {
        heading: 'El hallazgo necesita dueño y fecha',
        paragraphs: [
          'Un checklist archivado sin seguimiento no mejora la flota. Cada observación relevante tiene que transformarse en una orden, una programación futura o una aceptación explícita del riesgo.',
        ],
        bullets: [
          'Describir el hallazgo y la unidad.',
          'Asignar prioridad y responsable.',
          'Definir fecha de resolución o próxima revisión.',
          'Verificar el cierre y conservar el historial.',
        ],
      },
      {
        heading: 'Revisar el checklist periódicamente',
        paragraphs: [
          'Las fallas repetidas y los nuevos modelos de unidad obligan a ajustar los ítems. Revisar el formato cada algunos meses evita que crezca sin control o quede desactualizado.',
        ],
      },
    ],
  },
  {
    slug: 'costo-total-flota',
    title: 'Costo total de la flota: mirar más allá de la factura del taller',
    excerpt:
      'Paradas, traslados, repuestos y administración: qué costos conviene reunir para comparar alternativas de mantenimiento.',
    category: 'Gestión',
    readMinutes: 6,
    publishedAt: '2026-10-22',
    sections: [
      {
        heading: 'La reparación es solo una parte',
        paragraphs: [
          'Comparar proveedores únicamente por mano de obra deja afuera el costo de tener una unidad detenida. Para una empresa, ese tiempo puede significar entregas incumplidas, alquiler de reemplazo o reprogramación de equipos.',
          'Una visión completa suma mantenimiento planificado, correctivos, repuestos, cubiertas, traslados, gestión documental y horas administrativas.',
        ],
      },
      {
        heading: 'Normalizar para comparar',
        paragraphs: [
          'El costo por unidad y el costo por kilómetro permiten comparar meses con distinta actividad. También ayudan a detectar vehículos cuyo mantenimiento ya resulta desproporcionado.',
        ],
        bullets: [
          'Costo mensual por unidad activa.',
          'Costo por kilómetro recorrido.',
          'Gasto preventivo versus correctivo.',
          'Días fuera de servicio por unidad.',
        ],
      },
      {
        heading: 'Usar informes para decidir',
        paragraphs: [
          'Los informes mensuales muestran desvíos; los trimestrales permiten ver tendencias; los anuales ayudan a presupuestar renovaciones y negociar coberturas.',
          'El objetivo no es producir más reportes, sino que cada indicador tenga una decisión asociada: cambiar un intervalo, reemplazar una unidad, reservar repuestos o capacitar conductores.',
        ],
      },
    ],
  },
];

export function getArticle(slug: string): AcademyArticle | undefined {
  return articles.find((article) => article.slug === slug);
}
