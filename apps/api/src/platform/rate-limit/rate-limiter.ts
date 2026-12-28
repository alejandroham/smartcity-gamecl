import { ProblemError } from '../errors/problem';

/** Reglas de docs/COSTOS.md §2. Los valores viven en system_config.rate_limits. */
export type RateRule =
  | 'otp_request_ip' | 'otp_request_email' | 'otp_request_email_day' | 'otp_verify_ip' | 'email_day' | 'default_user';

export interface RateLimiter {
  /** Cuenta un uso. Devuelve null si está permitido, o los segundos de espera si se excedió. */
  hit(rule: RateRule, subject: string): Promise<number | null>;
}
export const RATE_LIMITER = Symbol('RateLimiter');

export async function enforceRateLimit(limiter: RateLimiter, rule: RateRule, subject: string): Promise<void> {
  const retryAfter = await limiter.hit(rule, subject);
  if (retryAfter !== null) throw new ProblemError('RATE_LIMITED', undefined, undefined, retryAfter);
}
