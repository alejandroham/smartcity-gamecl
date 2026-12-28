-- 0002 — Territorio del piloto: San Pedro de la Paz (HU-005).
-- Los id usan el Código Único Territorial (CUT). Idempotente.

INSERT INTO data_sources (id, name, organization, url, data_type, format, license, update_frequency,
                          coverage, status, confidence, known_limitations, last_checked_at)
VALUES
  ('limite-spdp-aproximado',
   'Límite aproximado de San Pedro de la Paz',
   'Equipo smartcity-gamecl',
   NULL,
   'territorial', 'WKT', 'Uso interno', 'una vez',
   'San Pedro de la Paz', 'in_development', 'baja',
   'Polígono simplificado trazado a mano para el desarrollo. Debe reemplazarse por el límite comunal oficial '
   || '(IDE Chile u OpenStreetMap) antes de abrir la demo; puede aceptar o rechazar puntos cercanos al borde.',
   now())
ON CONFLICT (id) DO UPDATE SET known_limitations = EXCLUDED.known_limitations, last_checked_at = EXCLUDED.last_checked_at;

INSERT INTO countries (id, name) VALUES ('CL', 'Chile') ON CONFLICT (id) DO NOTHING;
INSERT INTO regions (id, country_id, name) VALUES ('08', 'CL', 'Región del Biobío') ON CONFLICT (id) DO NOTHING;
INSERT INTO provinces (id, region_id, name) VALUES ('081', '08', 'Concepción') ON CONFLICT (id) DO NOTHING;

INSERT INTO communes (id, province_id, name, boundary, boundary_source, enabled)
VALUES (
  '08108', '081', 'San Pedro de la Paz',
  -- El borde este sigue la ribera oeste del Biobío (aprox.): la ribera este es Concepción/Chiguayante.
  ST_GeogFromText('SRID=4326;MULTIPOLYGON(((
    -73.1150 -36.8180, -73.0880 -36.8230, -73.0720 -36.8400, -73.0680 -36.8650,
    -73.0650 -36.8950, -73.0800 -36.9250, -73.1250 -36.9350, -73.1700 -36.9200,
    -73.1850 -36.8900, -73.1700 -36.8500, -73.1450 -36.8250, -73.1150 -36.8180
  )))'),
  'limite-spdp-aproximado',
  true
)
ON CONFLICT (id) DO UPDATE SET boundary = EXCLUDED.boundary, boundary_source = EXCLUDED.boundary_source,
                               enabled = EXCLUDED.enabled, updated_at = now();
