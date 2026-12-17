CREATE TABLE IF NOT EXISTS turnos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  empresa TEXT NOT NULL DEFAULT '',
  contacto TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  unidad TEXT NOT NULL DEFAULT '',
  tipo_servicio TEXT NOT NULL,
  fecha_preferida TEXT NOT NULL,
  franja TEXT NOT NULL,
  mensaje TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmado', 'atendido', 'cancelado')),
  notas_internas TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_turnos_created ON turnos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_turnos_fecha ON turnos(fecha_preferida, estado);
