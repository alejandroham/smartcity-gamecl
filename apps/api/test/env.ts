import { createHash } from 'node:crypto';
import { loadEnv, type Env } from '../src/platform/config/env';

/** Claves de prueba derivadas de su nombre: deterministas y sin valor fuera de los tests. */
const fakeKey = (name: string) => createHash('sha256').update(`test:${name}`).digest('base64');

/** Base propia de las pruebas de la API, creada por test/global-setup.mjs; no choca con las de database/. */
export function testDatabaseUrl(role?: string): string {
  const url = new URL(process.env.DATABASE_TEST_ADMIN_URL ?? 'postgres://nadie@127.0.0.1:1/ninguna');
  url.pathname = '/smartcity_api_test';
  if (role) url.searchParams.set('role', role);
  return url.toString();
}

export function testEnvSource(): Record<string, string> {
  return {
    NODE_ENV: 'test',
    APP_ORIGIN: 'http://localhost:5173',
    DATABASE_URL: testDatabaseUrl('app_api'),
    SESSION_SECRET: fakeKey('session'),
    OTP_HMAC_SECRET: fakeKey('otp'),
    PII_ENCRYPTION_KEY: fakeKey('pii-enc'),
    PII_HMAC_KEY: fakeKey('pii-hmac'),
    RATE_LIMIT_HMAC_KEY: fakeKey('rate'),
  };
}

export const testEnv = (): Env => loadEnv(testEnvSource());
