import type { RateLimiter, RateRule } from '../../platform/rate-limit/rate-limiter';
import type { AccessRepository, AccountRepository, EmailSender, IdentityCrypto, NewSession, OtpAttempt, SignIn } from '../domain/ports';
import type { Profile } from '../domain/profile';
import type { StoredSession } from '../domain/session';

export const NOW = new Date('2026-12-01T12:00:00Z');

type Otp = Parameters<AccessRepository['replaceOtp']>[0] & { attempts: number; consumed: boolean };

/** Dobles en memoria con el mismo comportamiento observable que los repositorios reales. */
export class FakeAccess implements AccessRepository {
  otp: Otp | null = null;
  session: StoredSession | null = null;
  lastSignIn: SignIn | null = null;
  opened: NewSession[] = [];
  touched: Date[] = [];
  purgedAt: Date | null = null;
  loseSignInRace = false;

  async replaceOtp(otp: Parameters<AccessRepository['replaceOtp']>[0]) {
    this.otp = { ...otp, attempts: 0, consumed: false };
  }
  private open(now: Date) {
    return this.otp && !this.otp.consumed && this.otp.expiresAt > now ? this.otp : null;
  }
  async spendOtpAttempt(emailHmac: Buffer, now: Date): Promise<OtpAttempt | null> {
    const otp = this.open(now);
    if (!otp || !otp.emailHmac.equals(emailHmac) || otp.attempts >= 5) return null;
    otp.attempts += 1;
    return { id: otp.id, codeHash: otp.codeHash, attempts: otp.attempts };
  }
  async hasLockedOtp(_emailHmac: Buffer, now: Date) {
    return (this.open(now)?.attempts ?? 0) >= 5;
  }
  async signIn(signIn: SignIn) {
    if (this.loseSignInRace) return null;
    this.lastSignIn = signIn;
    this.opened.push(signIn.session);
    if (this.otp) this.otp.consumed = true;
    return { userId: signIn.newUserId };
  }
  async findSession(tokenHash: Buffer) {
    return tokenHash.toString() === 'session:token' ? this.session : null;
  }
  async touchSession(_id: string, now: Date) {
    this.touched.push(now);
  }
  async revokeSession() {}
  async purgeExpired(now: Date) {
    this.purgedAt = now;
  }
}

export class FakeAccounts implements AccountRepository {
  profile: Profile | null = { alias: null, role: 'citizen', policyVersion: null };
  takenAlias = 'ocupado';
  deleted: { userId: string; now: Date } | null = null;
  consent: { policyVersion: string; now: Date } | null = null;

  async findProfile() {
    return this.profile;
  }
  async setAlias(_userId: string, alias: string) {
    if (alias === this.takenAlias) return false;
    this.profile = { ...this.profile!, alias };
    return true;
  }
  async saveConsent(_userId: string, policyVersion: string, now: Date) {
    this.consent = { policyVersion, now };
  }
  async deleteAccount(userId: string, now: Date) {
    this.deleted = { userId, now };
  }
}

export class FakeCrypto implements IdentityCrypto {
  private ids = 0;
  newId() {
    return `id-${++this.ids}`;
  }
  newOtpCode() {
    return '123456';
  }
  newSessionToken() {
    return 'token';
  }
  hashEmail(email: string) {
    return Buffer.from(`email:${email}`);
  }
  encryptEmail(email: string) {
    return Buffer.from(`cifrado:${email}`);
  }
  hashOtp(emailHmac: Buffer, code: string) {
    return Buffer.from(`${emailHmac.toString()}:${code}`);
  }
  hashSessionToken(token: string) {
    return Buffer.from(`session:${token}`);
  }
  equals(a: Buffer, b: Buffer) {
    return a.equals(b);
  }
}

export class FakeEmails implements EmailSender {
  sent: { email: string; code: string }[] = [];
  fails = false;
  async sendOtp(email: string, code: string) {
    if (this.fails) throw new Error(`proveedor caído para ${email}`);
    this.sent.push({ email, code });
  }
}

export class FakeLimiter implements RateLimiter {
  hits: [RateRule, string][] = [];
  exceeded: RateRule | null = null;
  async hit(rule: RateRule, subject: string) {
    this.hits.push([rule, subject]);
    return rule === this.exceeded ? 42 : null;
  }
}
