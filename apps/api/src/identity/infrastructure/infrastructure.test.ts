import { createDecipheriv } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { testEnv } from '../../../test/env';
import { createEmailSender } from './email-senders';
import { NodeIdentityCrypto } from './node-identity-crypto';

const env = testEnv();
const crypto = new NodeIdentityCrypto(env);
const EMAIL = 'persona@example.com';

describe('NodeIdentityCrypto', () => {
  it('cifra el correo con un IV distinto cada vez y se puede descifrar con la clave', () => {
    const a = crypto.encryptEmail(EMAIL);
    expect(a.equals(crypto.encryptEmail(EMAIL))).toBe(false);
    expect(a.includes(EMAIL)).toBe(false);
    const decipher = createDecipheriv('aes-256-gcm', env.PII_ENCRYPTION_KEY, a.subarray(0, 12));
    decipher.setAuthTag(a.subarray(12, 28));
    expect(decipher.update(a.subarray(28), undefined, 'utf8') + decipher.final('utf8')).toBe(EMAIL);
  });
  it('el hash del código depende del correo', () => {
    const mine = crypto.hashOtp(crypto.hashEmail(EMAIL), '123456');
    expect(crypto.equals(mine, crypto.hashOtp(crypto.hashEmail(EMAIL), '123456'))).toBe(true);
    expect(crypto.equals(mine, crypto.hashOtp(crypto.hashEmail('otra@example.com'), '123456'))).toBe(false);
    expect(crypto.equals(mine, Buffer.from('corto'))).toBe(false);
  });
  it('genera códigos de 6 dígitos y tokens de 256 bits', () => {
    for (let i = 0; i < 50; i++) expect(crypto.newOtpCode()).toMatch(/^\d{6}$/);
    expect(Buffer.from(crypto.newSessionToken(), 'base64url')).toHaveLength(32);
  });
  it('genera UUID v7 ordenados por tiempo', () => {
    const early = crypto.newId(new Date('2026-01-01'));
    expect(early).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(early < crypto.newId(new Date('2026-01-02'))).toBe(true);
  });
});

describe('createEmailSender', () => {
  it('en desarrollo muestra el código con el correo enmascarado', async () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    await createEmailSender('development').sendOtp(EMAIL, '123456');
    expect(log).toHaveBeenCalledWith('Código para p***@example.com: 123456');
    log.mockRestore();
  });
  it('en producción se niega a usar la consola', () => {
    expect(() => createEmailSender('production')).toThrow(/proveedor de correo/);
  });
});
