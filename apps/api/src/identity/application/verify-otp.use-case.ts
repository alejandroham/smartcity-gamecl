import { ProblemError } from '../../platform/errors/problem';
import { normalizeEmail } from '../domain/email';
import { judgeOtpAttempt } from '../domain/otp';
import type { AccessRepository, Clock, IdentityCrypto, OtpAttempt } from '../domain/ports';
import { SESSION_TTL_MS } from '../domain/session';

/** HU-101. El intento se gasta antes de comparar: peticiones simultáneas no regalan intentos. */
export class VerifyOtpUseCase {
  constructor(
    private readonly access: AccessRepository,
    private readonly crypto: IdentityCrypto,
    private readonly clock: Clock,
  ) {}

  async execute(rawEmail: string, code: string): Promise<{ userId: string; token: string }> {
    const email = normalizeEmail(rawEmail);
    const emailHmac = this.crypto.hashEmail(email);
    const now = this.clock();
    const attempt = await this.spendAttempt(emailHmac, now);

    const matches = this.crypto.equals(attempt.codeHash, this.crypto.hashOtp(emailHmac, code));
    const result = judgeOtpAttempt(matches, attempt.attempts);
    if (result === 'locked') throw new ProblemError('OTP_LOCKED');
    if (result === 'invalid') throw new ProblemError('OTP_INVALID');

    const token = this.crypto.newSessionToken();
    const signedIn = await this.access.signIn({
      otpId: attempt.id,
      emailHmac,
      newUserId: this.crypto.newId(now),
      emailEncrypted: this.crypto.encryptEmail(email),
      session: {
        id: this.crypto.newId(now),
        tokenHash: this.crypto.hashSessionToken(token),
        createdAt: now,
        expiresAt: new Date(now.getTime() + SESSION_TTL_MS),
      },
    });
    if (!signedIn) throw new ProblemError('OTP_INVALID');
    return { userId: signedIn.userId, token };
  }

  private async spendAttempt(emailHmac: Buffer, now: Date): Promise<OtpAttempt> {
    const attempt = await this.access.spendOtpAttempt(emailHmac, now);
    if (attempt) return attempt;
    throw new ProblemError((await this.access.hasLockedOtp(emailHmac, now)) ? 'OTP_LOCKED' : 'OTP_INVALID');
  }
}
