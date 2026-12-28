-- 0003 — Identidad (HU-101 a HU-108, ADR-0003, PRD §5.2 y §21)
-- Los datos personales viven solo en private_user_data: correo cifrado más un HMAC para buscarlo.

CREATE TABLE users (
  id          uuid PRIMARY KEY,
  role        text NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen','moderator','admin')),
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active','deleted')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz,
  CHECK ((status = 'deleted') = (deleted_at IS NOT NULL))
);

CREATE TABLE private_user_data (
  user_id             uuid PRIMARY KEY REFERENCES users(id),
  email_encrypted     bytea NOT NULL,
  email_hmac          bytea NOT NULL UNIQUE,
  policy_version      text,
  consent_at          timestamptz,
  adult_confirmed_at  timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  -- El consentimiento es completo o no existe.
  CHECK (num_nulls(policy_version, consent_at, adult_confirmed_at) IN (0, 3))
);

CREATE TABLE public_profiles (
  user_id     uuid PRIMARY KEY REFERENCES users(id),
  alias       text CHECK (alias ~ '^[a-zA-Z0-9_-]{3,24}$'),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
-- "Vecino" y "vecino" son el mismo alias: evita la suplantación por mayúsculas.
CREATE UNIQUE INDEX public_profiles_alias_unique ON public_profiles (lower(alias));

CREATE TABLE otp_codes (
  id           uuid PRIMARY KEY,
  email_hmac   bytea NOT NULL,
  code_hash    bytea NOT NULL,
  attempts     smallint NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  created_at   timestamptz NOT NULL,
  expires_at   timestamptz NOT NULL,
  consumed_at  timestamptz
);
-- Un solo código vigente por correo: pedir otro reemplaza al anterior.
CREATE UNIQUE INDEX otp_codes_one_open ON otp_codes (email_hmac) WHERE consumed_at IS NULL;
CREATE INDEX otp_codes_created ON otp_codes (created_at);

CREATE TABLE sessions (
  id            uuid PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users(id),
  token_hash    bytea NOT NULL UNIQUE,
  created_at    timestamptz NOT NULL,
  last_seen_at  timestamptz NOT NULL,
  expires_at    timestamptz NOT NULL,
  revoked_at    timestamptz
);
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX sessions_expires ON sessions (expires_at);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['users','private_user_data','public_profiles','otp_codes','sessions']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON %I FROM anon, authenticated, PUBLIC', t);
    EXECUTE format('CREATE POLICY app_api_all ON %I TO app_api USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

-- users no se borra: la fila sin datos personales sostiene los reportes anonimizados (HU-108).
-- app_api no puede cambiar roles: solo status y deleted_at.
GRANT SELECT, INSERT, UPDATE (status, deleted_at) ON users TO app_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON private_user_data, public_profiles, otp_codes, sessions TO app_api;

-- Reglas nuevas de rate limit para bases ya sembradas; en una base nueva las trae el seed 0001.
UPDATE system_config
SET value = '{"otp_request_email_day":[10,86400],"email_day":[80,86400]}'::jsonb || value, updated_at = now()
WHERE key = 'rate_limits';
