import { ApiFailure } from './client';

const MESSAGES: Partial<Record<ApiFailure['code'], string>> = {
  NETWORK: 'No pudimos conectar. Revisa tu conexión e intenta de nuevo.',
  VALIDATION_FAILED: 'Revisa los datos e intenta de nuevo.',
  AUTH_REQUIRED: 'Tu sesión terminó. Ingresa de nuevo.',
  OTP_INVALID: 'El código es incorrecto o ya venció.',
  OTP_LOCKED: 'Demasiados intentos con este código. Pide uno nuevo.',
  ALIAS_TAKEN: 'Ese alias ya está en uso. Prueba con otro.',
  EMAIL_CAPACITY_REACHED: 'Hoy no podemos enviar más correos. Intenta mañana.',
  SERVICE_DEGRADED: 'No pudimos enviar el correo. Intenta de nuevo en unos minutos.',
};
const FALLBACK = 'Algo falló de nuestro lado. Intenta de nuevo en unos minutos.';

function waitText(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  if (minutes <= 1) return 'un minuto';
  return minutes < 60 ? `${minutes} minutos` : `${Math.ceil(minutes / 60)} h`;
}

export function messageFor(error: unknown): string {
  if (!(error instanceof ApiFailure)) return FALLBACK;
  if (error.code === 'RATE_LIMITED') return `Demasiados intentos. Prueba de nuevo en ${waitText(error.retryAfterSeconds ?? 60)}.`;
  return MESSAGES[error.code] ?? FALLBACK;
}
