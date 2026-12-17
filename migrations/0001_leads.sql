CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo TEXT NOT NULL DEFAULT 'cotizacion' CHECK (tipo IN ('cotizacion', 'contacto')),
  empresa TEXT NOT NULL DEFAULT '',
  cuit TEXT NOT NULL DEFAULT '',
  contacto TEXT NOT NULL,
  email TEXT NOT NULL,
  telefono TEXT NOT NULL DEFAULT '',
  unidades INTEGER,
  flota TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT '',
  mensaje TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'nuevo' CHECK (estado IN ('nuevo', 'contactado', 'cerrado')),
  notas_internas TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_estado ON leads(estado, created_at DESC);
