// PostgreSQL + PostGIS local para desarrollo, sin Docker (docs/DESARROLLO-LOCAL.md).
// Uso: pnpm db:local <setup|start|stop|status|reset>
// Los datos viven en .local/pgdata (ignorado por git). Solo escucha en localhost.
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import { migrate, seed } from './lib.mjs';

export const PORT = 54329;
export const DATA_DIR = fileURLToPath(new URL('../../.local/pgdata', import.meta.url));
const LOG_FILE = fileURLToPath(new URL('../../.local/postgres.log', import.meta.url));
const PG_BIN_CANDIDATES = ['/opt/homebrew/opt/postgresql@18/bin', '/usr/local/opt/postgresql@18/bin'];
const DATABASES = { dev: 'smartcity', test: 'smartcity_test' };
// Rol con LOGIN que hereda los permisos mínimos de app_api: la API local se conecta igual que en producción.
const API_LOGIN_ROLE = 'app_api_local';

export const urls = {
  admin: (db) => `postgres://postgres@localhost:${PORT}/${db}`,
  api: (db) => `postgres://${API_LOGIN_ROLE}@localhost:${PORT}/${db}`,
};

function pg(command, args, options = {}) {
  const env = { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', PATH: [...PG_BIN_CANDIDATES, process.env.PATH].join(delimiter) };
  return execFileSync(command, args, { env, stdio: 'pipe', encoding: 'utf8', ...options });
}

function isRunning() {
  try {
    pg('pg_ctl', ['-D', DATA_DIR, 'status']);
    return true;
  } catch {
    return false;
  }
}

function init() {
  if (existsSync(DATA_DIR)) return;
  // trust solo es aceptable porque el servidor escucha únicamente en localhost y es de desarrollo.
  pg('initdb', ['-D', DATA_DIR, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--locale=C']);
}

function start() {
  init();
  if (!isRunning()) pg('pg_ctl', ['-D', DATA_DIR, '-l', LOG_FILE, '-w', '-o', `-p ${PORT} -c listen_addresses=localhost -k /tmp`, 'start']);
  console.log(`PostgreSQL local en localhost:${PORT}`);
}

function stop() {
  if (isRunning()) pg('pg_ctl', ['-D', DATA_DIR, '-w', 'stop']);
  console.log('PostgreSQL local detenido.');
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

async function setup() {
  start();
  for (const name of Object.values(DATABASES)) await ensureDatabase(name);
  await prepareDev();
  console.log('\nListo. Copia en apps/api/.env (no se commitea):');
  console.log(`DATABASE_URL=${urls.api(DATABASES.dev)}`);
  console.log(`DATABASE_ADMIN_URL=${urls.admin(DATABASES.dev)}`);
  console.log(`DATABASE_TEST_ADMIN_URL=${urls.admin(DATABASES.test)}`);
}

function status() {
  console.log(isRunning() ? `Corriendo en localhost:${PORT} (${DATA_DIR})` : 'Detenido.');
}

async function reset() {
  stop();
  rmSync(DATA_DIR, { recursive: true, force: true });
  await setup();
}

const COMMANDS = { setup, start, stop, status, reset };

if (import.meta.url === `file://${process.argv[1]}`) {
  const command = COMMANDS[process.argv[2]];
  if (!command) {
    console.error(`Uso: pnpm db:local <${Object.keys(COMMANDS).join('|')}>`);
    process.exit(1);
  }
  await command();
}
