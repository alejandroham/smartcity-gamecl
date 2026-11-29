-- 0001 — Plataforma y territorio (HU-004)
-- SQL estándar de PostgreSQL + PostGIS: corre igual en Supabase y en Postgres puro (ADR-0002).
-- Se ejecuta con un usuario dueño (DATABASE_ADMIN_URL), nunca con app_api.

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Roles -------------------------------------------------------------------
-- anon y authenticated existen en Supabase; se crean aquí para que Postgres puro se comporte igual.
-- app_api es el único rol que usa la API. Su contraseña y LOGIN se configuran fuera del repo:
--   ALTER ROLE app_api LOGIN PASSWORD '<secreto>';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_api') THEN CREATE ROLE app_api NOLOGIN; END IF;
END $$;

GRANT USAGE ON SCHEMA public TO app_api;
-- Ningún objeto nuevo queda accesible por defecto para los roles de la Data API de Supabase.
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated, PUBLIC;

-- Territorio (PRD §4.3: país → región → provincia → comuna → sector) ------
-- Los id de región, provincia y comuna usan el Código Único Territorial (CUT) de Chile.
CREATE TABLE countries (
  id          text PRIMARY KEY CHECK (id ~ '^[A-Z]{2}$'),
  name        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE regions (
  id          text PRIMARY KEY,
  country_id  text NOT NULL REFERENCES countries(id),
  name        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE provinces (
  id          text PRIMARY KEY,
  region_id   text NOT NULL REFERENCES regions(id),
  name        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE data_sources (
  id                 text PRIMARY KEY,
  name               text NOT NULL,
  organization       text NOT NULL,
  url                text,
  data_type          text NOT NULL,
  format             text NOT NULL,
  license            text NOT NULL,
  update_frequency   text,
  coverage           text,
  status             text NOT NULL DEFAULT 'discovered' CHECK (status IN
                     ('discovered','evaluating','approved','in_development','operational','degraded','suspended','retired')),
  confidence         text NOT NULL CHECK (confidence IN ('alta','media','baja')),
  known_limitations  text,
  published_at       date,
  last_checked_at    timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE communes (
  id              text PRIMARY KEY,
  province_id     text NOT NULL REFERENCES provinces(id),
  name            text NOT NULL,
  boundary        geography(MultiPolygon, 4326) NOT NULL,
  boundary_source text NOT NULL REFERENCES data_sources(id),
  enabled         boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX communes_boundary_gist ON communes USING GIST (boundary);

CREATE TABLE sectors (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commune_id  text NOT NULL REFERENCES communes(id),
  name        text NOT NULL,
  boundary    geography(MultiPolygon, 4326) NOT NULL,
  source_id   text NOT NULL REFERENCES data_sources(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (commune_id, name)
);
CREATE INDEX sectors_boundary_gist ON sectors USING GIST (boundary);

-- Categorías de reportes (PRD §10.2) ---------------------------------------
CREATE TABLE categories (
  id          text PRIMARY KEY CHECK (id ~ '^[a-z_]+$'),
  name        text NOT NULL,
  sort_order  smallint NOT NULL,
  active      boolean NOT NULL DEFAULT true
);

CREATE TABLE subcategories (
  id           text PRIMARY KEY CHECK (id ~ '^[a-z_]+$'),
  category_id  text NOT NULL REFERENCES categories(id),
  name         text NOT NULL,
  sort_order   smallint NOT NULL,
  active       boolean NOT NULL DEFAULT true
);

-- Plataforma ---------------------------------------------------------------
CREATE TABLE system_config (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  description text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Append-only (PRD §21.4): app_api solo puede leer e insertar.
CREATE TABLE audit_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    uuid,
  actor_role  text NOT NULL,
  action      text NOT NULL,
  target_type text NOT NULL,
  target_id   text,
  reason      text,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_target ON audit_logs (target_type, target_id, created_at DESC);

-- Rate limit de ventana fija (docs/COSTOS.md §2). bucket_key es un HMAC: nunca IP ni correo en claro.
CREATE TABLE rate_limit_buckets (
  bucket_key    text NOT NULL,
  window_start  timestamptz NOT NULL,
  hits          integer NOT NULL DEFAULT 1 CHECK (hits > 0),
  expires_at    timestamptz NOT NULL,
  PRIMARY KEY (bucket_key, window_start)
);
CREATE INDEX rate_limit_buckets_expires ON rate_limit_buckets (expires_at);

-- Cierre por defecto (ADR-0002) --------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['countries','regions','provinces','data_sources','communes','sectors',
                           'categories','subcategories','system_config','audit_logs','rate_limit_buckets']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON %I FROM anon, authenticated, PUBLIC', t);
  END LOOP;
END $$;

-- Permisos mínimos de app_api. Lo que no se concede aquí (por ejemplo UPDATE en audit_logs) falla.
GRANT SELECT ON countries, regions, provinces, communes, sectors, categories, subcategories,
                data_sources, system_config TO app_api;
GRANT SELECT, INSERT ON audit_logs TO app_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit_buckets TO app_api;

-- RLS: app_api ve todo en las tablas donde tiene permisos; anon y authenticated no tienen política alguna.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['countries','regions','provinces','data_sources','communes','sectors',
                           'categories','subcategories','system_config','audit_logs','rate_limit_buckets']
  LOOP
    EXECUTE format('CREATE POLICY app_api_all ON %I TO app_api USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
