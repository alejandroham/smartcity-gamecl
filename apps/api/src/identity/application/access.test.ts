import { beforeEach, describe, expect, it } from 'vitest';
import { AuthenticateSessionUseCase } from './authenticate-session.use-case';
import { FakeAccess, FakeCrypto, FakeEmails, FakeLimiter, NOW } from './fakes.test-support';
import { RequestOtpUseCase } from './request-otp.use-case';
import { VerifyOtpUseCase } from './verify-otp.use-case';

const EMAIL = 'persona@example.com';
let access: FakeAccess;
let emails: FakeEmails;
let limiter: FakeLimiter;
let now: Date;
let request: RequestOtpUseCase;
let verify: VerifyOtpUseCase;
let authenticate: AuthenticateSessionUseCase;

beforeEach(() => {
  access = new FakeAccess();
  emails = new FakeEmails();
  limiter = new FakeLimiter();
  now = NOW;
  const crypto = new FakeCrypto();
  const clock = () => now;
  request = new RequestOtpUseCase(access, crypto, emails, limiter, clock);
  verify = new VerifyOtpUseCase(access, crypto, clock);
  authenticate = new AuthenticateSessionUseCase(access, crypto, clock);
});

describe('pedir un código', () => {
  it('envía al correo normalizado un código que vence en 5 minutos', async () => {
    await request.execute(' Persona@Example.com');
    expect(emails.sent).toEqual([{ email: EMAIL, code: '123456' }]);
    expect(access.otp).toMatchObject({ createdAt: NOW, expiresAt: new Date('2026-12-01T12:05:00Z') });
    expect(access.purgedAt).toBe(NOW);
  });

  it('guarda solo el hash del código', async () => {
    await request.execute(EMAIL);
    expect(access.otp?.codeHash.toString()).toBe(`email:${EMAIL}:123456`);
  });

  it('cuenta por correo en dos ventanas y contra el tope diario global', async () => {
    await request.execute(EMAIL);
    const key = Buffer.from(`email:${EMAIL}`).toString('hex');
    expect(limiter.hits).toEqual([['otp_request_email', key], ['otp_request_email_day', key], ['email_day', 'all']]);
  });

  it.each(['otp_request_email', 'otp_request_email_day'] as const)('al exceder %s no envía nada', async (rule) => {
    limiter.exceeded = rule;
    await expect(request.execute(EMAIL)).rejects.toMatchObject({ code: 'RATE_LIMITED', retryAfterSeconds: 42 });
    expect(emails.sent).toEqual([]);
  });

  it('al agotar el tope diario responde EMAIL_CAPACITY_REACHED y no envía', async () => {
    limiter.exceeded = 'email_day';
    await expect(request.execute(EMAIL)).rejects.toMatchObject({ code: 'EMAIL_CAPACITY_REACHED' });
    expect(emails.sent).toEqual([]);
  });

  it('si el proveedor falla, el error no arrastra el correo', async () => {
    emails.fails = true;
    const error = await request.execute(EMAIL).catch((e: unknown) => e);
    expect(error).toMatchObject({ code: 'SERVICE_DEGRADED', detail: undefined });
    expect(String(error)).not.toContain(EMAIL);
  });
});

describe('verificar el código', () => {
  beforeEach(() => request.execute(EMAIL));

  it('con el código correcto abre una sesión de 30 días y guarda el correo cifrado', async () => {
    const result = await verify.execute('PERSONA@example.com', '123456');
    expect(result).toEqual({ userId: 'id-2', token: 'token' });
    expect(access.lastSignIn).toEqual({
      otpId: 'id-1',
      emailHmac: Buffer.from(`email:${EMAIL}`),
      newUserId: 'id-2',
      emailEncrypted: Buffer.from(`cifrado:${EMAIL}`),
      session: { id: 'id-3', tokenHash: Buffer.from('session:token'), createdAt: NOW, expiresAt: new Date('2026-12-31T12:00:00Z') },
    });
  });

  it('un código incorrecto no abre sesión', async () => {
    await expect(verify.execute(EMAIL, '000000')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    expect(access.opened).toEqual([]);
  });

  it('tras 5 fallos, ni el código correcto sirve', async () => {
    for (let i = 0; i < 4; i++) await expect(verify.execute(EMAIL, '000000')).rejects.toMatchObject({ code: 'OTP_INVALID' });
    await expect(verify.execute(EMAIL, '000000')).rejects.toMatchObject({ code: 'OTP_LOCKED' });
    await expect(verify.execute(EMAIL, '123456')).rejects.toMatchObject({ code: 'OTP_LOCKED' });
    expect(access.opened).toEqual([]);
  });

  it('a los 5 minutos el código vence', async () => {
    now = new Date('2026-12-01T12:05:00Z');
    await expect(verify.execute(EMAIL, '123456')).rejects.toMatchObject({ code: 'OTP_INVALID' });
  });

  it('si otra petición usó el código primero, esta no entra', async () => {
    access.loseSignInRace = true;
    await expect(verify.execute(EMAIL, '123456')).rejects.toMatchObject({ code: 'OTP_INVALID' });
  });
});

describe('autenticar la sesión', () => {
  beforeEach(() => {
    access.session = { id: 's1', userId: 'u1', role: 'citizen', lastSeenAt: NOW, expiresAt: new Date('2026-12-31T12:00:00Z'), revokedAt: null };
  });

  it('una sesión vigente devuelve quién es, sin anotar el uso si es reciente', async () => {
    expect(await authenticate.verify('token')).toEqual({ id: 's1', userId: 'u1', role: 'citizen' });
    expect(access.touched).toEqual([]);
  });
  it('anota el uso si pasó más de una hora', async () => {
    now = new Date('2026-12-01T14:00:00Z');
    expect(await authenticate.verify('token')).not.toBeNull();
    expect(access.touched).toEqual([now]);
  });
  it('un token desconocido o una sesión vencida no sirven', async () => {
    expect(await authenticate.verify('otro')).toBeNull();
    now = new Date('2027-01-15T12:00:00Z');
    expect(await authenticate.verify('token')).toBeNull();
    expect(access.touched).toEqual([]);
  });
});
