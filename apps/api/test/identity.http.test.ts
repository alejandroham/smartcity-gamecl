// HU-101 a HU-106 y HU-108 de punta a punta: HTTP → casos de uso → PostgreSQL con el rol app_api.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { POLICY_VERSION } from '@sc/validation';
import Ajv2020 from 'ajv/dist/2020';
import postgres from 'postgres';
import request, { type Response } from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app';
import { FakeEmails } from '../src/identity/application/fakes.test-support';
import { CLOCK, EMAIL_SENDER } from '../src/identity/identity.tokens';
import { testDatabaseUrl, testEnv } from './env';

const spec = parse(readFileSync(join(__dirname, '../../../packages/contracts/openapi.yaml'), 'utf8')) as object;
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(spec, 'spec');
const matchesContract = (schema: string, body: unknown) => {
  const valid = ajv.validate({ $ref: `spec#/components/schemas/${schema}` }, body);
  expect(ajv.errors ?? []).toEqual([]);
  return valid;
};

const EMAIL = 'persona@example.com';
const BASE = '/api/v1';
const MINUTE = 60_000;

describe.skipIf(!process.env.DATABASE_TEST_ADMIN_URL)('identidad', () => {
  let app: INestApplication;
  let admin: postgres.Sql;
  const emails = new FakeEmails();
  let now = new Date();

  beforeAll(async () => {
    admin = postgres(testDatabaseUrl(), { max: 1, onnotice: () => {} });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(testEnv())] })
      .overrideProvider(EMAIL_SENDER).useValue(emails)
      .overrideProvider(CLOCK).useValue(() => now)
      .compile();
    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
    await admin?.end();
  });
  beforeEach(async () => {
    await admin`TRUNCATE users, private_user_data, public_profiles, otp_codes, sessions, rate_limit_buckets, audit_logs`;
    emails.sent = [];
    now = new Date();
  });

  const http = () => request(app.getHttpServer());
  const resetLimits = () => admin`TRUNCATE rate_limit_buckets`;
  const askCode = (email = EMAIL) => http().post(`${BASE}/auth/otp/request`).send({ email });
  const verify = (code: string, email = EMAIL) => http().post(`${BASE}/auth/otp/verify`).send({ email, code });
  const lastCode = () => emails.sent.at(-1)!.code;
  const wrongCode = () => (lastCode() === '000000' ? '111111' : '000000');
  const cookieOf = (res: Response) => String(res.headers['set-cookie']?.[0]).split(';')[0]!;
  const signIn = async (email = EMAIL) => {
    expect((await askCode(email)).status).toBe(202);
    const res = await verify(lastCode(), email);
    expect(res.status).toBe(200);
    return cookieOf(res);
  };
  const expectProblem = (res: Response, status: number, code: string) => {
    expect(res.status).toBe(status);
    const body = JSON.parse(res.text) as { code: string };
    expect(body.code).toBe(code);
    matchesContract('Problem', body);
    expect(res.text).not.toContain(EMAIL);
  };

  describe('HU-101 ingreso con código', () => {
    it('ingresa con el código correcto y ve su perfil', async () => {
      const asked = await askCode();
      expect(asked.status).toBe(202);
      matchesContract('Accepted', asked.body);
      expect(asked.text).not.toContain(lastCode());

      const res = await verify(lastCode());
      expect(res.status).toBe(200);
      matchesContract('Me', res.body);
      expect(res.body).toMatchObject({ alias: null, xp: 0, role: 'citizen', needsOnboarding: true });
      expect(res.text).not.toContain(EMAIL);
      expect(res.headers['set-cookie']![0]).toMatch(/^__Host-session=[\w-]{43}; Max-Age=2592000; Path=\/; .*HttpOnly; Secure; SameSite=Strict$/);

      const me = await http().get(`${BASE}/users/me`).set('Cookie', cookieOf(res));
      expect(me.status).toBe(200);
      expect(me.body).toEqual(res.body);
    });

    it('responde lo mismo a un correo registrado y a uno nuevo', async () => {
      await signIn();
      const [known, unknown] = [await askCode(), await askCode('nueva@example.com')];
      expect([known.status, known.body]).toEqual([unknown.status, unknown.body]);
    });

    it('tras 5 códigos incorrectos, el correcto responde OTP_LOCKED y un código nuevo sí sirve', async () => {
      await askCode();
      for (let i = 0; i < 4; i++) expectProblem(await verify(wrongCode()), 401, 'OTP_INVALID');
      expectProblem(await verify(wrongCode()), 429, 'OTP_LOCKED');
      expectProblem(await verify(lastCode()), 429, 'OTP_LOCKED');
      await askCode();
      expect((await verify(lastCode())).status).toBe(200);
    });

    it('intentos simultáneos no regalan intentos', async () => {
      await askCode();
      await Promise.all(Array.from({ length: 8 }, () => verify(wrongCode())));
      expectProblem(await verify(lastCode()), 429, 'OTP_LOCKED');
    });

    it('el código sirve una sola vez, aunque llegue dos veces a la vez', async () => {
      await askCode();
      const statuses = (await Promise.all([verify(lastCode()), verify(lastCode())])).map((r) => r.status);
      expect(statuses.sort()).toEqual([200, 401]);
      expectProblem(await verify(lastCode()), 401, 'OTP_INVALID');
    });

    it('un código vencido no sirve', async () => {
      await askCode();
      now = new Date(now.getTime() + 5 * MINUTE);
      expectProblem(await verify(lastCode()), 401, 'OTP_INVALID');
    });

    it('pedir otro código reemplaza al anterior', async () => {
      await askCode();
      const first = lastCode();
      do await askCode(); while (lastCode() === first);
      expectProblem(await verify(first), 401, 'OTP_INVALID');
      expect((await verify(lastCode())).status).toBe(200);
    });

    it('rechaza datos inválidos sin repetirlos', async () => {
      const res = await http().post(`${BASE}/auth/otp/request`).send({ email: 'no-es-correo', admin: true });
      expectProblem(res, 400, 'VALIDATION_FAILED');
      expect(res.text).not.toContain('no-es-correo');
    });

    it('en la base no quedan el correo, el código ni el token en claro', async () => {
      const cookie = await signIn();
      const dump = JSON.stringify(await admin`
        SELECT to_jsonb(p) AS p, to_jsonb(o) AS o, to_jsonb(s) AS s FROM private_user_data p, otp_codes o, sessions s`);
      const readable = Buffer.concat((await admin`SELECT email_encrypted, email_hmac FROM private_user_data`)
        .flatMap((r) => [r.email_encrypted as Buffer, r.email_hmac as Buffer]));
      expect(readable.includes(EMAIL)).toBe(false);
      for (const secret of [EMAIL, cookie.split('=')[1]!]) expect(dump).not.toContain(secret);
      expect(dump).not.toContain(Buffer.from(lastCode()).toString('hex'));
    });

    it('volver a ingresar usa la misma cuenta aunque cambien las mayúsculas', async () => {
      await signIn();
      await signIn('Persona@Example.com');
      const [{ count }] = await admin<[{ count: number }]>`SELECT count(*)::int AS count FROM users`;
      expect(count).toBe(1);
    });
  });

  describe('HU-102 rate limit', () => {
    it('limita a 3 códigos por correo cada 15 minutos', async () => {
      for (let i = 0; i < 3; i++) expect((await askCode()).status).toBe(202);
      const res = await askCode();
      expectProblem(res, 429, 'RATE_LIMITED');
      expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
      expect(Number(res.headers['retry-after'])).toBeLessThanOrEqual(900);
      expect(emails.sent).toHaveLength(3);
    });

    it('limita a 5 pedidos por IP aunque cambie el correo', async () => {
      for (let i = 0; i < 5; i++) expect((await askCode(`p${i}@example.com`)).status).toBe(202);
      expectProblem(await askCode('p6@example.com'), 429, 'RATE_LIMITED');
    });

    it('limita las verificaciones por IP', async () => {
      for (let i = 0; i < 10; i++) await verify('123456');
      expectProblem(await verify('123456'), 429, 'RATE_LIMITED');
    });

    it('no guarda la IP ni el correo', async () => {
      await askCode();
      const keys = (await admin`SELECT bucket_key FROM rate_limit_buckets`).map((r) => String(r.bucket_key));
      expect(keys).toHaveLength(4);
      for (const key of keys) expect(key).toMatch(/^[0-9a-f]{32}$/);
    });

    it('limita las peticiones por usuario', async () => {
      const cookie = await signIn();
      await http().get(`${BASE}/users/me`).set('Cookie', cookie);
      await admin`UPDATE rate_limit_buckets SET hits = 300`;
      expectProblem(await http().get(`${BASE}/users/me`).set('Cookie', cookie), 429, 'RATE_LIMITED');
    });
  });

  describe('HU-103 y HU-104 sesión', () => {
    it.each([['get', '/users/me'], ['patch', '/users/me'], ['delete', '/users/me'], ['post', '/users/me/consent'], ['post', '/auth/logout']] as const)(
      '%s %s sin cookie responde 401', async (method, path) => {
        expectProblem(await http()[method](`${BASE}${path}`), 401, 'AUTH_REQUIRED');
      });

    it('cerrar sesión la invalida en el servidor', async () => {
      const cookie = await signIn();
      const out = await http().post(`${BASE}/auth/logout`).set('Cookie', cookie);
      expect(out.status).toBe(204);
      expect(out.headers['set-cookie']![0]).toMatch(/^__Host-session=;.*Expires=Thu, 01 Jan 1970/);
      expectProblem(await http().get(`${BASE}/users/me`).set('Cookie', cookie), 401, 'AUTH_REQUIRED');
    });

    it('la sesión vence a los 7 días sin uso y el uso la extiende', async () => {
      const cookie = await signIn();
      const start = now.getTime();
      const meAfterDays = (days: number) => {
        now = new Date(start + days * 24 * 60 * MINUTE);
        return http().get(`${BASE}/users/me`).set('Cookie', cookie);
      };
      expect((await meAfterDays(6)).status).toBe(200);
      expect((await meAfterDays(12)).status).toBe(200);
      expect((await meAfterDays(19)).status).toBe(401);
    });

    it('rechaza escrituras desde otro origen y acepta las propias', async () => {
      const send = (origin: string) => http().post(`${BASE}/auth/otp/request`).set('Origin', origin).send({ email: EMAIL });
      expectProblem(await send('https://malicioso.example'), 403, 'ORIGIN_REJECTED');
      expectProblem(await send('null'), 403, 'ORIGIN_REJECTED');
      expect((await send('http://localhost:5173')).status).toBe(202);
    });
  });

  describe('HU-105 y HU-106 registro', () => {
    const setAlias = (cookie: string, alias: string) => http().patch(`${BASE}/users/me`).set('Cookie', cookie).send({ alias });
    const consent = (cookie: string, body: object) => http().post(`${BASE}/users/me/consent`).set('Cookie', cookie).send(body);

    it('con alias y consentimiento termina el registro', async () => {
      const cookie = await signIn();
      const res = await setAlias(cookie, 'vecina_1');
      expect(res.status).toBe(200);
      matchesContract('Me', res.body);
      expect(res.body).toMatchObject({ alias: 'vecina_1', needsOnboarding: true });
      expect((await consent(cookie, { policyVersion: POLICY_VERSION, isAdult: true })).status).toBe(204);
      const me = await http().get(`${BASE}/users/me`).set('Cookie', cookie);
      expect(me.body).toMatchObject({ alias: 'vecina_1', needsOnboarding: false });
    });

    it('un alias ajeno se rechaza aunque cambien las mayúsculas; el propio no', async () => {
      const first = await signIn();
      await setAlias(first, 'Vecina');
      await resetLimits();
      const second = await signIn('otra@example.com');
      expectProblem(await setAlias(second, 'vecina'), 409, 'ALIAS_TAKEN');
      expect((await setAlias(first, 'vecina')).status).toBe(200);
      expectProblem(await setAlias(first, 'con espacio'), 400, 'VALIDATION_FAILED');
    });

    it('sin declarar mayoría de edad no hay consentimiento', async () => {
      const cookie = await signIn();
      expectProblem(await consent(cookie, { policyVersion: POLICY_VERSION, isAdult: false }), 400, 'VALIDATION_FAILED');
      expectProblem(await consent(cookie, { policyVersion: '2020-01-01', isAdult: true }), 400, 'VALIDATION_FAILED');
    });
  });

  describe('HU-108 borrar la cuenta', () => {
    it('elimina los datos personales, cierra todas las sesiones y deja auditoría', async () => {
      const [cookie, otherDevice] = [await signIn(), await signIn()];
      expect((await http().delete(`${BASE}/users/me`).set('Cookie', cookie)).status).toBe(204);
      for (const c of [cookie, otherDevice]) {
        expectProblem(await http().get(`${BASE}/users/me`).set('Cookie', c), 401, 'AUTH_REQUIRED');
      }
      const [left] = await admin`SELECT
        (SELECT count(*)::int FROM private_user_data) AS private, (SELECT count(*)::int FROM public_profiles) AS profiles,
        (SELECT count(*)::int FROM sessions) AS sessions, (SELECT count(*)::int FROM otp_codes) AS codes`;
      expect(left).toEqual({ private: 0, profiles: 0, sessions: 0, codes: 0 });
      expect(await admin`SELECT status FROM users`).toMatchObject([{ status: 'deleted' }]);
      expect(await admin`SELECT action, actor_role FROM audit_logs`).toMatchObject([{ action: 'account.deleted', actor_role: 'citizen' }]);
    });

    it('volver a ingresar con el mismo correo crea una cuenta nueva', async () => {
      const cookie = await signIn();
      await http().delete(`${BASE}/users/me`).set('Cookie', cookie);
      const again = await http().get(`${BASE}/users/me`).set('Cookie', await signIn());
      expect(again.body).toMatchObject({ alias: null, needsOnboarding: true });
    });
  });

  it('borra lo que cumplió su retención al pedir un código', async () => {
    await signIn();
    now = new Date(now.getTime() + 61 * 24 * 60 * MINUTE);
    await resetLimits();
    await askCode('nueva@example.com');
    const [left] = await admin`SELECT (SELECT count(*)::int FROM sessions) AS sessions, (SELECT count(*)::int FROM otp_codes) AS codes`;
    expect(left).toEqual({ sessions: 0, codes: 1 });
  });

  it('la API se conecta con permisos mínimos', async () => {
    const api = postgres(testEnv().DATABASE_URL, { max: 1 });
    try {
      expect(await api`SELECT current_user::text AS who`).toEqual([{ who: 'app_api' }]);
    } finally {
      await api.end();
    }
  });
});
