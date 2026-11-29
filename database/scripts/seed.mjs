import { adminConnection, seed } from './lib.mjs';

const sql = adminConnection();
try {
  const files = await seed(sql);
  console.log(`Seeds aplicados: ${files.join(', ')}`);
} finally {
  await sql.end();
}
