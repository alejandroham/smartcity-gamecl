import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { createApp } from '../src/app';
import { testEnv } from './env';
import { listRoutes, RouteInfo } from './routes';

// Debe coincidir con docs/SECURITY.md §2 y packages/contracts/scripts/contract-rules.test.mjs.
const ALLOWED_PUBLIC = ['GET /health', 'POST /auth/otp/request', 'POST /auth/otp/verify'];

const spec = parse(readFileSync(join(__dirname, '../../../packages/contracts/openapi.yaml'), 'utf8')) as {
  paths: Record<string, Record<string, unknown>>;
};
const key = (r: RouteInfo) => `${r.method} ${r.path}`;

describe('arquitectura de rutas', () => {
  let app: INestApplication;
  let routes: RouteInfo[];

  beforeAll(async () => {
    app = await createApp(testEnv());
    await app.init();
    routes = listRoutes(app);
  });
  afterAll(() => app.close());

  it('detecta las rutas registradas y cuáles son públicas', () => {
    expect(routes).toContainEqual({ method: 'GET', path: '/health', isPublic: true, hasIpLimit: false });
  });

  it('solo las rutas permitidas son públicas (default-deny)', () => {
    const publicRoutes = routes.filter((r) => r.isPublic).map(key);
    expect(publicRoutes.every((r) => ALLOWED_PUBLIC.includes(r))).toBe(true);
  });

  it('toda ruta pública que escribe tiene límite por IP', () => {
    const unlimited = routes.filter((r) => r.isPublic && r.method !== 'GET' && !r.hasIpLimit).map(key);
    expect(unlimited).toEqual([]);
  });

  it('toda ruta implementada existe en el contrato OpenAPI (contract-first)', () => {
    const missing = routes.filter((r) => !spec.paths[r.path]?.[r.method.toLowerCase()]).map(key);
    expect(missing).toEqual([]);
  });
});
