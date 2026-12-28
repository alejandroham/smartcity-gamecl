// Pruebas de integración contra un PostgreSQL + PostGIS real (HU-004, HU-005).
// Usan una base desechable: DATABASE_TEST_ADMIN_URL. En CI REQUIRE_DB=1 hace que falten = falla.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import postgres from 'postgres';
import { MIGRATIONS_DIR, migrate, seed, sqlFiles } from '../scripts/lib.mjs';

const url = process.env.DATABASE_TEST_ADMIN_URL;
if (!url && process.env.REQUIRE_DB === '1') throw new Error('REQUIRE_DB=1 pero falta DATABASE_TEST_ADMIN_URL');

const TABLES = ['countries', 'regions', 'provinces', 'data_sources', 'communes', 'sectors',
  'categories', 'subcategories', 'system_config', 'audit_logs', 'rate_limit_buckets',
  'users', 'private_user_data', 'public_profiles', 'otp_codes', 'sessions'];

describe.skipIf(!url)('base de datos', () => {
  let sql: postgres.Sql;

  beforeAll(async () => {
    sql = postgres(url!, { max: 1, onnotice: () => {} });
    await sql.unsafe('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await migrate(sql);
    await seed(sql);
  });
  afterAll(() => sql?.end());

  it('dos migraciones concurrentes no chocan: una aplica y la otra espera', async () => {
    await sql.unsafe('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    const a = postgres(url!, { max: 1, onnotice: () => {} });
    const b = postgres(url!, { max: 1, onnotice: () => {} });
    try {
      const [first, second] = await Promise.all([migrate(a), migrate(b)]);
      expect([...first, ...second].sort()).toEqual(sqlFiles(MIGRATIONS_DIR).map((f) => f.name));
    } finally {
      await Promise.all([a.end(), b.end()]);
    }
    await seed(sql);
  });

  it('las migraciones son idempotentes: la segunda pasada no aplica nada', async () => {
    expect(await migrate(sql)).toEqual([]);
  });

  it('se niega a continuar si una migración aplicada fue editada', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sc-migrations-'));
    const [first] = sqlFiles(MIGRATIONS_DIR);
    writeFileSync(join(dir, first.name), `${first.sql}\n-- editada`);
    await expect(migrate(sql, dir)).rejects.toThrow(/cambió después de aplicarse/);
  });

  it('los seeds son idempotentes', async () => {
    await seed(sql);
    const [{ count }] = await sql`SELECT count(*)::int AS count FROM categories`;
    expect(count).toBe(8);
  });

  it('todas las tablas tienen RLS activado', async () => {
    const rows = await sql`SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace
                           AND relkind = 'r' AND relname = ANY(${TABLES}) AND relrowsecurity`;
    expect(rows.map((r) => r.relname).sort()).toEqual([...TABLES].sort());
  });

  it('el rol anon no puede leer ninguna tabla', async () => {
    // Todas las tablas del esquema, incluidas las que crean extensiones (spatial_ref_sys de PostGIS).
    const granted = await sql`SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace
                              AND relkind IN ('r', 'v', 'm', 'p')
                              AND (has_table_privilege('anon', oid, 'SELECT,INSERT,UPDATE,DELETE')
                                OR has_table_privilege('authenticated', oid, 'SELECT,INSERT,UPDATE,DELETE'))`;
    expect(granted.map((r) => r.relname)).toEqual([]);
    for (const table of TABLES) {
      await expect(
        sql.begin(async (tx) => {
          await tx`SET LOCAL ROLE anon`;
          return tx.unsafe(`SELECT 1 FROM ${table} LIMIT 1`);
        }),
      // Sin USAGE en el esquema, Postgres ni siquiera revela que la tabla existe.
      ).rejects.toThrow(/permission denied|does not exist/);
    }
  });

  it('app_api puede leer el catálogo pero no modificar la auditoría', async () => {
    await sql.begin(async (tx) => {
      await tx`SET LOCAL ROLE app_api`;
      const rows = await tx`SELECT id FROM categories`;
      expect(rows).toHaveLength(8);
      // Las consultas espaciales siguen funcionando con los permisos mínimos (migración 0002).
      const [covered] = await tx`SELECT count(*)::int AS n FROM communes
        WHERE ST_Covers(boundary, ST_SetSRID(ST_MakePoint(-73.105, -36.856), 4326)::geography)`;
      expect(covered.n).toBe(1);
      await tx`INSERT INTO audit_logs (actor_role, action, target_type) VALUES ('system', 'test', 'test')`;
    });
    await expect(
      sql.begin(async (tx) => {
        await tx`SET LOCAL ROLE app_api`;
        await tx`UPDATE audit_logs SET reason = 'alterado'`;
      }),
    ).rejects.toThrow(/permission denied/);
  });

  it('app_api no puede cambiar roles ni borrar usuarios', async () => {
    const asApi = (statement: string) =>
      sql.begin(async (tx) => {
        await tx`SET LOCAL ROLE app_api`;
        await tx.unsafe(statement);
      });
    await expect(asApi("UPDATE users SET role = 'admin'")).rejects.toThrow(/permission denied/);
    await expect(asApi('DELETE FROM users')).rejects.toThrow(/permission denied/);
  });

  it('el alias es único sin distinguir mayúsculas', async () => {
    const insert = (id: string, alias: string) => sql.begin(async (tx) => {
      await tx`INSERT INTO users (id) VALUES (${id})`;
      await tx`INSERT INTO public_profiles (user_id, alias) VALUES (${id}, ${alias})`;
    });
    await insert('00000000-0000-7000-8000-000000000001', 'Vecino');
    await expect(insert('00000000-0000-7000-8000-000000000002', 'vecino')).rejects.toThrow(/alias_unique/);
  });

  it('la cobertura distingue puntos dentro y fuera de San Pedro de la Paz', async () => {
    const covers = async (lat: number, lng: number) => {
      const [row] = await sql`SELECT EXISTS (SELECT 1 FROM communes WHERE enabled
        AND ST_Covers(boundary, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography)) AS inside`;
      return row.inside;
    };
    expect(await covers(-36.856, -73.105)).toBe(true); // Laguna Grande
    expect(await covers(-33.4489, -70.6693)).toBe(false); // Santiago
    // Ribera este del Biobío: pertenecen a Concepción y Chiguayante, no a San Pedro de la Paz.
    expect(await covers(-36.845, -73.055)).toBe(false); // Pedro de Valdivia, Concepción
    expect(await covers(-36.827, -73.0498)).toBe(false); // Plaza de la Independencia, Concepción
    expect(await covers(-36.905, -73.03)).toBe(false); // Chiguayante
  });

  it('la búsqueda espacial de comunas usa el índice GIST', async () => {
    await sql`SET enable_seqscan = off`;
    const plan = await sql`EXPLAIN SELECT id FROM communes
      WHERE ST_Covers(boundary, ST_SetSRID(ST_MakePoint(-73.1, -36.85), 4326)::geography)`;
    await sql`SET enable_seqscan = on`;
    expect(plan.map((r) => r['QUERY PLAN']).join('\n')).toContain('communes_boundary_gist');
  });
});
