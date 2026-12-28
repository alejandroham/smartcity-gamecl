import { createCipheriv, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import type { Env } from '../../platform/config/env';
import type { IdentityCrypto } from '../domain/ports';

type Keys = Pick<Env, 'SESSION_SECRET' | 'OTP_HMAC_SECRET' | 'PII_ENCRYPTION_KEY' | 'PII_HMAC_KEY'>;

const hmac = (key: Buffer, value: string) => createHmac('sha256', key).update(value).digest();
const IV_BYTES = 12;

export class NodeIdentityCrypto implements IdentityCrypto {
  constructor(private readonly keys: Keys) {}

  /** UUID v7: 48 bits de tiempo y el resto aleatorio, para que los índices crezcan en orden. */
  newId(now: Date): string {
    const bytes = randomBytes(16);
    bytes.writeUIntBE(now.getTime(), 0, 6);
    bytes[6] = (bytes[6]! & 0x0f) | 0x70;
    bytes[8] = (bytes[8]! & 0x3f) | 0x80;
    return bytes.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  }

  newOtpCode(): string {
    return String(randomInt(1_000_000)).padStart(6, '0');
  }

  newSessionToken(): string {
    return randomBytes(32).toString('base64url');
  }

  hashEmail(email: string): Buffer {
    return hmac(this.keys.PII_HMAC_KEY, email);
  }

  /** AES-256-GCM. Formato guardado: iv (12) + etiqueta (16) + texto cifrado. */
  encryptEmail(email: string): Buffer {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv('aes-256-gcm', this.keys.PII_ENCRYPTION_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(email, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
  }

  /** Incluye el correo: el mismo código para otra persona da otro hash. */
  hashOtp(emailHmac: Buffer, code: string): Buffer {
    return hmac(this.keys.OTP_HMAC_SECRET, `${emailHmac.toString('hex')}:${code}`);
  }

  hashSessionToken(token: string): Buffer {
    return hmac(this.keys.SESSION_SECRET, token);
  }

  equals(a: Buffer, b: Buffer): boolean {
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
