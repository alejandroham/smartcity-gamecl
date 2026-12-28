-- 0001 — Catálogo de categorías (PRD §10.2) y configuración inicial (HU-005).
-- Idempotente: se puede ejecutar cuantas veces haga falta.

INSERT INTO categories (id, name, sort_order) VALUES
  ('infraestructura_vial',      'Infraestructura vial',          1),
  ('mobiliario_urbano',         'Mobiliario urbano',             2),
  ('accesibilidad_movilidad',   'Accesibilidad y movilidad',     3),
  ('espacios_publicos',         'Espacios públicos',             4),
  ('limpieza_medioambiente',    'Limpieza y medioambiente',      5),
  ('alumbrado_servicios',       'Alumbrado y servicios',         6),
  ('seguridad_infraestructura', 'Seguridad e infraestructura',   7),
  ('otros',                     'Otros problemas urbanos',       8)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order;

INSERT INTO subcategories (id, category_id, name, sort_order) VALUES
  ('bache',                  'infraestructura_vial',      'Bache o hundimiento',            1),
  ('vereda_danada',          'infraestructura_vial',      'Vereda dañada',                  2),
  ('senalizacion_vial',      'infraestructura_vial',      'Señalización dañada o ausente',  3),
  ('banca_danada',           'mobiliario_urbano',         'Banca dañada',                   1),
  ('paradero_danado',        'mobiliario_urbano',         'Paradero dañado',                2),
  ('rampa_inexistente',      'accesibilidad_movilidad',   'Rampa ausente o bloqueada',      1),
  ('cruce_peligroso',        'accesibilidad_movilidad',   'Cruce peligroso',                2),
  ('plaza_deteriorada',      'espacios_publicos',         'Plaza o área verde deteriorada', 1),
  ('juegos_infantiles',      'espacios_publicos',         'Juegos infantiles en mal estado',2),
  ('microbasural',           'limpieza_medioambiente',    'Microbasural',                   1),
  ('arbol_riesgo',           'limpieza_medioambiente',    'Árbol con riesgo de caída',      2),
  ('luminaria_apagada',      'alumbrado_servicios',       'Luminaria apagada',              1),
  ('tapa_registro',          'seguridad_infraestructura', 'Tapa de registro ausente',       1),
  ('cable_colgando',         'seguridad_infraestructura', 'Cable caído o colgando',         2),
  ('otro',                   'otros',                     'Otro',                           1)
ON CONFLICT (id) DO UPDATE SET category_id = EXCLUDED.category_id, name = EXCLUDED.name, sort_order = EXCLUDED.sort_order;

-- Valores configurables. Los pesos y umbrales son iniciales y deben validarse con especialistas (PRD §11.2).
INSERT INTO system_config (key, value, description) VALUES
  ('criticality.weights',     '{"gravity":0.40,"risk":0.35,"exposure":0.25}', 'Pesos de C = 0.40G + 0.35R + 0.25E (PRD §11.2)'),
  ('criticality.thresholds',  '{"informativo":1.00,"bajo":1.80,"moderado":2.60,"alto":3.40,"critico":4.20}', 'Límite inferior de cada nivel de criticidad'),
  ('confidence.bands',        '{"reliable":0.85,"warning":0.65}', 'Bandas de confianza de la IA (PRD §11.3)'),
  ('duplicates.radius_m',     '40', 'Radio de búsqueda de posibles duplicados (PRD §10.5)'),
  ('ai.user_daily_quota',     '5', 'Análisis de IA por usuario y día (docs/COSTOS.md)'),
  ('ai.daily_budget_usd',     '1.00', 'Presupuesto diario de IA en dólares'),
  ('ai.monthly_budget_usd',   '10.00', 'Presupuesto mensual de IA en dólares'),
  ('xp.rewards',              '{"report_published":50,"duplicate_confirmed":5,"useful_photo":10}', 'Recompensas de XP (PRD §17.5)'),
  ('rate_limits',             '{"otp_request_ip":[5,900],"otp_request_email":[3,900],"otp_request_email_day":[10,86400],"email_day":[80,86400],"otp_verify_ip":[10,900],"reports_create_user":[10,86400],"default_user":[300,60]}', '[límite, ventana en segundos] por regla (docs/COSTOS.md §2)')
ON CONFLICT (key) DO NOTHING;
