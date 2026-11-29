import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

export const MIGRATIONS_DIR = fileURLToPath(new URL('../migrations', import.meta.url));
export const SEEDS_DIR = fileURLToPath(new URL('../seeds', import.meta.url));

/** Conexión con privilegios de dueño. Solo para migraciones y seeds, nunca para la API. */
export function adminConnection(url = process.env.DATABASE_ADMIN_URL) {
  if (!url) throw new Error('Falta DATABASE_ADMIN_URL (ver .env.example).');
  return postgres(url, { max: 1, onnotice: () => {} });
}

export function sqlFiles(dir) {
  return readdirSync(dir)
    .filter((f) => /^\d{4}_[a-z0-9_]+\.sql$/.test(f))
    .sort()
    .map((name) => {
      const sql = readFileSync(join(dir, name), 'utf8');
      return { name, sql, checksum: createHash('sha256').update(sql).digest('hex') };
    });
}

/**
 * Aplica en orden las migraciones pendientes, cada una en su propia transacción.
 * Si una migración ya aplicada cambió, se detiene: las migraciones no se editan, se agregan.
 */
export async function migrate(sql, dir = MIGRATIONS_DIR) {
  await sql`CREATE TABLE IF NOT EXISTS schema_migrations (
    version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`;
  await sql`REVOKE ALL ON schema_migrations FROM PUBLIC`;
  const applied = new Map((await sql`SELECT version, checksum FROM schema_migrations`).map((r) => [r.version, r.checksum]));
  const done = [];
  for (const file of sqlFiles(dir)) {
    const previous = applied.get(file.name);
    if (previous && previous !== file.checksum) throw new Error(`La migración ${file.name} cambió después de aplicarse.`);
    if (previous) continue;
    await sql.begin(async (tx) => {
      await tx.unsafe(file.sql);
      await tx`INSERT INTO schema_migrations (version, checksum) VALUES (${file.name}, ${file.checksum})`;
    });
    done.push(file.name);
  }
  return done;
}

/** Los seeds son idempotentes (ON CONFLICT), así que se ejecutan completos cada vez. */
export async function seed(sql, dir = SEEDS_DIR) {
  const files = sqlFiles(dir);
  await sql.begin(async (tx) => {
    for (const file of files) await tx.unsafe(file.sql);
  });
  return files.map((f) => f.name);
}
