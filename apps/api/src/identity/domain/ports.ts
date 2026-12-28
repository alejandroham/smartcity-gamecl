import type { Profile } from './profile';
import type { StoredSession } from './session';

export type Clock = () => Date;

export interface OtpAttempt {
  readonly id: string;
  readonly codeHash: Buffer;
  readonly attempts: number;
}

export interface NewSession {
  readonly id: string;
  readonly tokenHash: Buffer;
  readonly createdAt: Date;
  readonly expiresAt: Date;
}

export interface SignIn {
  readonly otpId: string;
  readonly emailHmac: Buffer;
  /** Datos de la cuenta que se crea si el correo todavía no tiene una. */
  readonly newUserId: string;
  readonly emailEncrypted: Buffer;
  readonly session: NewSession;
}

/** Códigos y sesiones. Cada operación es atómica: dos peticiones a la vez no se pisan. */
export interface AccessRepository {
  /** Deja este código como el único vigente del correo. */
  replaceOtp(otp: { id: string; emailHmac: Buffer; codeHash: Buffer; createdAt: Date; expiresAt: Date }): Promise<void>;
  /** Gasta un intento del código vigente. `null` si no hay uno al que le queden intentos. */
  spendOtpAttempt(emailHmac: Buffer, now: Date): Promise<OtpAttempt | null>;
  hasLockedOtp(emailHmac: Buffer, now: Date): Promise<boolean>;
  /** Consume el código, crea la cuenta si falta y abre la sesión. `null` si el código ya se usó. */
  signIn(signIn: SignIn): Promise<{ userId: string } | null>;
  findSession(tokenHash: Buffer): Promise<StoredSession | null>;
  touchSession(id: string, now: Date): Promise<void>;
  revokeSession(id: string, now: Date): Promise<void>;
  /** Borra códigos y sesiones que cumplieron su retención (docs/SECURITY.md §8). */
  purgeExpired(now: Date): Promise<void>;
}

export interface AccountRepository {
  findProfile(userId: string): Promise<Profile | null>;
  /** `false` si otra persona ya usa el alias. */
  setAlias(userId: string, alias: string, now: Date): Promise<boolean>;
  saveConsent(userId: string, policyVersion: string, now: Date): Promise<void>;
  /** Borra los datos personales, cierra las sesiones y deja auditoría. */
  deleteAccount(userId: string, now: Date): Promise<void>;
}

export interface IdentityCrypto {
  newId(now: Date): string;
  newOtpCode(): string;
  newSessionToken(): string;
  hashEmail(email: string): Buffer;
  encryptEmail(email: string): Buffer;
  hashOtp(emailHmac: Buffer, code: string): Buffer;
  hashSessionToken(token: string): Buffer;
  /** Comparación en tiempo constante. */
  equals(a: Buffer, b: Buffer): boolean;
}

export interface EmailSender {
  sendOtp(email: string, code: string): Promise<void>;
}
