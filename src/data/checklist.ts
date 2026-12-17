/**
 * Checklist de inspección estandarizado (46 ítems).
 * Contenido original representativo de las categorías del servicio.
 * Cuando HRG provea su checklist oficial, se reemplaza este archivo sin tocar UI.
 */

export interface ChecklistGroup {
  category: string;
  items: string[];
}

export const checklistGroups: ChecklistGroup[] = [
  {
    category: 'Motor',
    items: [
      'Nivel y estado del aceite de motor',
      'Estado de la correa de distribución',
      'Fugas de aceite, refrigerante o combustible',
      'Estado de bujías / inyectores',
      'Rendimiento y ruido del motor',
    ],
  },
  {
    category: 'Caja de cambio',
    items: [
      'Nivel y estado del fluido de caja',
      'Desempeño del cambio de relaciones',
      'Ruidos y vibraciones en acoplamiento',
    ],
  },
  {
    category: 'Frenos',
    items: [
      'Espesor de pastillas y discos',
      'Nivel y estado del líquido de frenos',
      'Funcionamiento del freno de mano',
      'Desempeño en frenado y ausencia de tironeo',
    ],
  },
  {
    category: 'Suspensión y tren delantero',
    items: [
      'Estado de amortiguadores y resortes',
      'Pernos y bujes de suspensión',
      'Alineación y balanceo',
      'Juego en rótulas y terminales',
      'Estado de bieletas y bujes',
    ],
  },
  {
    category: 'Transmisión',
    items: [
      'Estado de semiejes y copelas',
      'Juntas homocinéticas',
      'Funcionamiento del tren motriz',
    ],
  },
  {
    category: 'Electricidad',
    items: [
      'Estado de batería y carga del alternador',
      'Encendido de luces, intermitentes y señaleros',
      'Estado de fusibles y cableado',
      'Diagnóstico con escáner computarizado',
      'Sensores y testigos del tablero',
    ],
  },
  {
    category: 'Aire acondicionado',
    items: [
      'Presión y rendimiento del sistema',
      'Estado del filtro de cabina',
      'Hermeticidad y olor del evaporador',
    ],
  },
  {
    category: 'Cubiertas',
    items: [
      'Estado de la banda y profundidad de dibujo',
      'Presión de inflado y homogeneidad',
      'Rueda de auxilio y herramientas',
    ],
  },
  {
    category: 'Escapes',
    items: [
      'Estado de tubos, silenciadores y soportes',
      'Ausencia de fugas y de humos anómalos',
    ],
  },
  {
    category: 'Chapa y pintura',
    items: [
      'Estado de carrocería y pintura',
      'Puertas, capó y cajón',
      'Óxido y puntos de corrosión',
    ],
  },
  {
    category: 'Lubricación y filtros',
    items: [
      'Cambio de aceite según plan',
      'Filtro de aceite',
      'Filtro de combustible',
      'Filtro de aire',
      'Puntos de lubricación general',
    ],
  },
  {
    category: 'Documentación y seguridad',
    items: [
      'Vigencia de RTO / ITV',
      'Seguro y póliza vigentes',
      'Licencias del conductor',
      'Extintor y botiquín',
      'Triángulo de seguridad y elementos de señalización',
    ],
  },
];

/** Total de ítems del checklist. */
export const checklistTotal = checklistGroups.reduce((n, g) => n + g.items.length, 0);
