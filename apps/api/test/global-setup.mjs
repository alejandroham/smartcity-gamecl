// Crea desde cero una base solo para una suite de pruebas, con las migraciones y seeds reales.
import postgres from 'postgres';
import { migrate, seed } from '../../../database/scripts/lib.mjs';

export default async function setup() {
  const adminUrl = process.env.DATABASE_TEST_ADMIN_URL;
  if (adminUrl) await createTestDatabase(adminUrl, 'smartcity_api_test');
  else if (process.env.REQUIRE_DB === '1') throw new Error('REQUIRE_DB=1 pero falta DATABASE_TEST_ADMIN_URL');
}

/** Borra y vuelve a crear una base desechable. `name` siempre es una constante de las pruebas. */
export async function createTestDatabase(adminUrl, name) {
  const admin = postgres(adminUrl, { max: 1, onnotice: () => {} });
  try {
    await admin.unsafe(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.unsafe(`CREATE DATABASE ${name} TEMPLATE template0`);
  } finally {
    await admin.end();
  }
  const url = new URL(adminUrl);
  url.pathname = `/${name}`;
  const sql = postgres(url.toString(), { max: 1, onnotice: () => {} });
  try {
    await migrate(sql);
    await seed(sql);
  } finally {
    await sql.end();
  }
}
