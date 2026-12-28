// PostgreSQL 17 + PostGIS local en un contenedor Podman (ADR-0009, docs/DESARROLLO-LOCAL.md).
// Uso: pnpm db:local <setup|start|stop|status|reset>
// Nada se instala en macOS: la base vive en el volumen "smartcity-pgdata" dentro de la máquina de Podman.
import { randomBytes } from 'node:crypto';
import { realpathSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { migrate, seed } from './lib.mjs';

export const PORT = 54329;
const IMAGE = 'localhost/smartcity-postgis:17';
const CONTAINER = 'smartcity-db';
const VOLUME = 'smartcity-pgdata';
const CONTAINERFILE_DIR = fileURLToPath(new URL('..', import.meta.url));
const ENV_FILE = fileURLToPath(new URL('../../apps/api/.env', import.meta.url));
const DATABASES = { dev: 'smartcity', test: 'smartcity_test' };
// Rol con LOGIN que hereda los permisos mínimos de app_api: la API local se conecta igual que en producción.
const API_LOGIN_ROLE = 'app_api_local';

export const urls = {
  admin: (db) => `postgres://postgres@localhost:${PORT}/${db}`,
  api: (db) => `postgres://${API_LOGIN_ROLE}@localhost:${PORT}/${db}`,
};

function podman(...args) {
  try {
    return execFileSync('podman', args, { stdio: 'pipe', encoding: 'utf8' }).trim();
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('No se encontró podman. Ver docs/DESARROLLO-LOCAL.md §1.', { cause: error });
    throw new Error(`podman ${args[0]} falló: ${String(error.stderr ?? '').trim()}`, { cause: error });
  }
}

function succeeds(...args) {
  try {
    podman(...args);
    return true;
  } catch {
    return false;
  }
}

function ensureMachine() {
  const running = podman('machine', 'list', '--format', '{{.Running}}').split('\n').includes('true');
  if (!running) throw new Error('La máquina de Podman está detenida. Ejecuta: podman machine start');
}

function ensureImage() {
  if (succeeds('image', 'exists', IMAGE)) return;
  console.log(`Construyendo ${IMAGE} (solo la primera vez)...`);
  podman('build', '-t', IMAGE, '-f', `${CONTAINERFILE_DIR}/Containerfile`, CONTAINERFILE_DIR);
}

function runContainer() {
  // Solo escucha en 127.0.0.1 del Mac. trust es aceptable únicamente por eso y por ser de desarrollo.
  podman('run', '-d', '--name', CONTAINER, '-p', `127.0.0.1:${PORT}:5432`, '-v', `${VOLUME}:/var/lib/postgresql/data`,
    '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', '-e', 'LANG=C.UTF-8', IMAGE);
}

async function waitUntilReady(attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    if (succeeds('exec', CONTAINER, 'pg_isready', '-U', 'postgres', '-h', 'localhost')) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`PostgreSQL no respondió a tiempo. Revisa: podman logs ${CONTAINER}`);
}

async function start() {
  ensureMachine();
  ensureImage();
  if (!succeeds('container', 'exists', CONTAINER)) runContainer();
  else podman('start', CONTAINER);
  await waitUntilReady();
  console.log(`PostgreSQL + PostGIS en localhost:${PORT} (contenedor ${CONTAINER})`);
}

function stop() {
  if (succeeds('container', 'exists', CONTAINER)) podman('stop', CONTAINER);
  console.log('PostgreSQL local detenido. Para liberar la RAM de la máquina: podman machine stop');
}

async function ensureDatabase(name) {
  const sql = postgres(urls.admin('postgres'), { max: 1, onnotice: () => {} });
  try {
    const [exists] = await sql`SELECT 1 FROM pg_database WHERE datname = ${name}`;
    if (!exists) await sql.unsafe(`CREATE DATABASE ${name}`);
  } finally {
    await sql.end();
  }
}

async function prepareDev() {
  const sql = postgres(urls.admin(DATABASES.dev), { max: 1, onnotice: () => {} });
  try {
    await migrate(sql);
    await seed(sql);
    await sql.unsafe(`DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${API_LOGIN_ROLE}') THEN
        CREATE ROLE ${API_LOGIN_ROLE} LOGIN IN ROLE app_api;
      END IF; END $$`);
    await sql.unsafe(`ALTER ROLE ${API_LOGIN_ROLE} SET role = 'app_api'`);
  } finally {
    await sql.end();
  }
}

const KEYS = ['SESSION_SECRET', 'OTP_HMAC_SECRET', 'PII_ENCRYPTION_KEY', 'PII_HMAC_KEY', 'RATE_LIMIT_HMAC_KEY'];

/** Contenido de apps/api/.env con claves aleatorias, válidas solo en esta máquina. */
export function localEnv(newKey = () => randomBytes(32).toString('base64')) {
  return [
    'APP_ORIGIN=http://localhost:5173',
    `DATABASE_URL=${urls.api(DATABASES.dev)}`,
    `DATABASE_ADMIN_URL=${urls.admin(DATABASES.dev)}`,
    `DATABASE_TEST_ADMIN_URL=${urls.admin(DATABASES.test)}`,
    ...KEYS.map((name) => `${name}=${newKey()}`),
    '',
  ].join('\n');
}

/** Nunca reemplaza un .env existente: cambiar las claves dejaría ilegibles los correos ya cifrados. */
function ensureEnvFile() {
  try {
    writeFileSync(ENV_FILE, localEnv(), { flag: 'wx', mode: 0o600 });
    console.log('\nListo. Se creó apps/api/.env con claves locales (no se commitea).');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    console.log('\nListo. apps/api/.env ya existía y no se modificó.');
  }
}

async function setup() {
  await start();
  for (const name of Object.values(DATABASES)) await ensureDatabase(name);
  await prepareDev();
  ensureEnvFile();
}

function status() {
  const state = succeeds('container', 'exists', CONTAINER)
    ? podman('container', 'inspect', CONTAINER, '--format', '{{.State.Status}}')
    : 'no creado';
  console.log(`Contenedor ${CONTAINER}: ${state} (localhost:${PORT}, volumen ${VOLUME})`);
}

async function reset() {
  if (succeeds('container', 'exists', CONTAINER)) podman('rm', '-f', CONTAINER);
  if (succeeds('volume', 'exists', VOLUME)) podman('volume', 'rm', VOLUME);
  await setup();
}

const COMMANDS = { setup, start, stop, status, reset };

if (import.meta.filename === realpathSync(process.argv[1])) {
  const command = COMMANDS[process.argv[2]];
  if (!command) {
    console.error(`Uso: pnpm db:local <${Object.keys(COMMANDS).join('|')}>`);
    process.exit(1);
  }
  try {
    await command();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
