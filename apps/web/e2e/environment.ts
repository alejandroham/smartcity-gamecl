import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const API_PORT = 3101;
export const WEB_PORT = 5183;
export const WEB_ORIGIN = `http://localhost:${WEB_PORT}`;
/** Consola de la API: ahí aparece el código, igual que en desarrollo. */
export const API_LOG = join(tmpdir(), 'smartcity-e2e-api.log');
export const DATABASE = 'smartcity_e2e_test';

export function adminUrl(): string {
  const url = process.env.DATABASE_TEST_ADMIN_URL;
  if (!url) throw new Error('Falta DATABASE_TEST_ADMIN_URL (docs/DESARROLLO-LOCAL.md §4)');
  return url;
}

export function databaseUrl(role?: string): string {
  const url = new URL(adminUrl());
  url.pathname = `/${DATABASE}`;
  if (role) url.searchParams.set('role', role);
  return url.toString();
}
