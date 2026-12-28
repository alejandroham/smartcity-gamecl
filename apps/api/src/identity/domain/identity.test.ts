import { POLICY_VERSION } from '@sc/validation';
import { describe, expect, it } from 'vitest';
import { maskEmail, normalizeEmail } from './email';
import { judgeOtpAttempt } from './otp';
import { needsOnboarding } from './profile';
import { isSessionActive, needsTouch, type StoredSession } from './session';

describe('correo', () => {
  it('ignora mayúsculas y espacios alrededor', () => {
    expect(normalizeEmail('  Persona@Example.COM ')).toBe('persona@example.com');
  });
  it('se enmascara dejando la primera letra y el dominio', () => {
    expect(maskEmail('persona@example.com')).toBe('p***@example.com');
  });
});

describe('judgeOtpAttempt', () => {
  it('acepta el código correcto, incluso en el quinto intento', () => {
    expect(judgeOtpAttempt(true, 1)).toBe('accepted');
    expect(judgeOtpAttempt(true, 5)).toBe('accepted');
  });
  it('el quinto fallo bloquea', () => {
    expect(judgeOtpAttempt(false, 4)).toBe('invalid');
    expect(judgeOtpAttempt(false, 5)).toBe('locked');
  });
});

describe('sesión', () => {
  const HOUR = 3_600_000;
  const start = new Date('2026-12-01T00:00:00Z');
  const after = (ms: number) => new Date(start.getTime() + ms);
  const session = (over: Partial<StoredSession> = {}): StoredSession => ({
    id: 's', userId: 'u', role: 'citizen', lastSeenAt: start, expiresAt: after(30 * 24 * HOUR), revokedAt: null, ...over,
  });

  it('vence a los 7 días sin uso', () => {
    expect(isSessionActive(session(), after(7 * 24 * HOUR - 1))).toBe(true);
    expect(isSessionActive(session(), after(7 * 24 * HOUR))).toBe(false);
  });
  it('vence al llegar su fecha final aunque se use', () => {
    const inUse = session({ lastSeenAt: after(30 * 24 * HOUR - 1) });
    expect(isSessionActive(inUse, after(30 * 24 * HOUR - 1))).toBe(true);
    expect(isSessionActive(inUse, after(30 * 24 * HOUR))).toBe(false);
  });
  it('una sesión revocada no sirve', () => {
    expect(isSessionActive(session({ revokedAt: start }), start)).toBe(false);
  });
  it('anota el uso como mucho una vez por hora', () => {
    expect(needsTouch(session(), after(HOUR - 1))).toBe(false);
    expect(needsTouch(session(), after(HOUR))).toBe(true);
  });
});

describe('needsOnboarding', () => {
  const complete = { alias: 'vecina', role: 'citizen', policyVersion: POLICY_VERSION };
  it('la versión vigente es una fecha', () => {
    expect(POLICY_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('termina con alias y consentimiento vigente', () => {
    expect(needsOnboarding(complete)).toBe(false);
  });
  it('falta si no hay alias, consentimiento o la política cambió', () => {
    expect(needsOnboarding({ ...complete, alias: null })).toBe(true);
    expect(needsOnboarding({ ...complete, policyVersion: null })).toBe(true);
    expect(needsOnboarding({ ...complete, policyVersion: '2020-01-01' })).toBe(true);
  });
});
