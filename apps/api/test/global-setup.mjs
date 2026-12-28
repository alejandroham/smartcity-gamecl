// Crea desde cero una base solo para las pruebas de la API, con las migraciones y seeds reales.
import postgres from 'postgres';
import { migrate, seed } from '../../../database/scripts/lib.mjs';

const DATABASE = 'smartcity_api_test';

export default async function setup() {
  const adminUrl = process.env.DATABASE_TEST_ADMIN_URL;
  if (!adminUrl) {
    if (process.env.REQUIRE_DB === '1') throw new Error('REQUIRE_DB=1 pero falta DATABASE_TEST_ADMIN_URL');
    return;
  }
  const admin = postgres(adminUrl, { max: 1, onnotice: () => {} });
  try {
    await admin.unsafe(`DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`);
    await admin.unsafe(`CREATE DATABASE ${DATABASE} TEMPLATE template0`);
  } finally {
    await admin.end();
  }
  const url = new URL(adminUrl);
  url.pathname = `/${DATABASE}`;
  const sql = postgres(url.toString(), { max: 1, onnotice: () => {} });
  try {
    await migrate(sql);
    await seed(sql);
  } finally {
    await sql.end();
  }
}
