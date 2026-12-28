import { Controller, Get, INestApplication, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { HealthController } from '../src/health/health.controller';
import { SESSION_VERIFIER } from '../src/platform/auth/session';
import { SessionGuard } from '../src/platform/auth/session.guard';
import { ProblemDetailsFilter } from '../src/platform/errors/problem-details.filter';
import { testEnv } from './env';

describe('GET /api/v1/health', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createApp(testEnv());
    await app.init();
  });
  afterAll(() => app.close());

  it('responde 200 sin sesión y sin datos internos', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('una ruta inexistente responde 404 en formato problem+json', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/no-existe');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(JSON.parse(res.text).code).toBe('NOT_FOUND');
  });
});

// Controller de prueba, sin @Public(): debe quedar protegido por el guard global.
@Controller('privado')
class PrivateController {
  @Get()
  secret(): { secret: string } {
    return { secret: 'no debería verse' };
  }
  @Get('falla')
  boom(): never {
    throw new Error('SELECT * FROM private_user_data WHERE email = x@y.cl');
  }
}

@Module({
  controllers: [HealthController, PrivateController],
  providers: [
    { provide: SESSION_VERIFIER, useValue: { verify: async () => null } },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ProblemDetailsFilter },
  ],
})
class TestModule {}

describe('default-deny', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [TestModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });
  afterAll(() => app.close());

  it('una ruta sin @Public responde 401 AUTH_REQUIRED', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/privado');
    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/problem+json');
    const body = JSON.parse(res.text);
    expect(body).toMatchObject({ status: 401, code: 'AUTH_REQUIRED' });
    expect(res.text).not.toContain('no debería verse');
  });

  it('una cookie de sesión inventada no abre la ruta', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/privado').set('Cookie', '__Host-session=inventada');
    expect(res.status).toBe(401);
  });
});
