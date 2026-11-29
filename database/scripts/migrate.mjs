import { adminConnection, migrate } from './lib.mjs';

const sql = adminConnection();
try {
  const done = await migrate(sql);
  console.log(done.length ? `Migraciones aplicadas: ${done.join(', ')}` : 'La base ya está al día.');
} finally {
  await sql.end();
}
