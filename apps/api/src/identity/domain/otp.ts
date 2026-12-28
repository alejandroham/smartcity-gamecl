export const OTP_TTL_MS = 5 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;

export type OtpResult = 'accepted' | 'invalid' | 'locked';

/** `attempts` incluye el intento actual. El quinto fallo bloquea el código (ADR-0003). */
export function judgeOtpAttempt(matches: boolean, attempts: number): OtpResult {
  if (matches) return 'accepted';
  return attempts >= OTP_MAX_ATTEMPTS ? 'locked' : 'invalid';
}
