import { ProblemError } from '../../platform/errors/problem';
import { enforceRateLimit, type RateLimiter } from '../../platform/rate-limit/rate-limiter';
import { normalizeEmail } from '../domain/email';
import { OTP_TTL_MS } from '../domain/otp';
import type { AccessRepository, Clock, EmailSender, IdentityCrypto } from '../domain/ports';

/** HU-101 y HU-102. Hace lo mismo exista o no la cuenta: nadie puede averiguar quién está registrado. */
export class RequestOtpUseCase {
  constructor(
    private readonly access: AccessRepository,
    private readonly crypto: IdentityCrypto,
    private readonly emails: EmailSender,
    private readonly limiter: RateLimiter,
    private readonly clock: Clock,
  ) {}

  async execute(rawEmail: string): Promise<void> {
    const email = normalizeEmail(rawEmail);
    const emailHmac = this.crypto.hashEmail(email);
    await this.enforceLimits(emailHmac.toString('hex'));

    const now = this.clock();
    await this.access.purgeExpired(now);
    const code = this.crypto.newOtpCode();
    await this.access.replaceOtp({
      id: this.crypto.newId(now),
      emailHmac,
      codeHash: this.crypto.hashOtp(emailHmac, code),
      createdAt: now,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    });
    await this.send(email, code);
  }

  private async enforceLimits(emailKey: string): Promise<void> {
    await enforceRateLimit(this.limiter, 'otp_request_email', emailKey);
    await enforceRateLimit(this.limiter, 'otp_request_email_day', emailKey);
    if ((await this.limiter.hit('email_day', 'all')) !== null) throw new ProblemError('EMAIL_CAPACITY_REACHED');
  }

  private async send(email: string, code: string): Promise<void> {
    try {
      await this.emails.sendOtp(email, code);
    } catch {
      // El error del proveedor puede traer el correo: no se propaga ni se registra.
      throw new ProblemError('SERVICE_DEGRADED');
    }
  }
}
