/**
 * Errores con un `code` estable del catálogo de docs/API.md.
 * El ProblemDetailsFilter los convierte en application/problem+json (RFC 9457).
 */
export type ProblemCode =
  | 'VALIDATION_FAILED' | 'INVALID_IMAGE' | 'AUTH_REQUIRED' | 'OTP_INVALID' | 'FORBIDDEN'
  | 'ORIGIN_REJECTED' | 'NOT_FOUND' | 'ALIAS_TAKEN' | 'INVALID_STATE' | 'IDEMPOTENCY_CONFLICT'
  | 'PAYLOAD_TOO_LARGE' | 'UNSUPPORTED_MEDIA_TYPE' | 'OUT_OF_COVERAGE' | 'MEDIA_REQUIRED'
  | 'RATE_LIMITED' | 'AI_QUOTA_EXCEEDED' | 'OTP_LOCKED' | 'INTERNAL_ERROR'
  | 'EMAIL_CAPACITY_REACHED' | 'SERVICE_DEGRADED';

interface ProblemDefinition {
  readonly status: number;
  readonly title: string;
}

export const PROBLEMS: Readonly<Record<ProblemCode, ProblemDefinition>> = {
  VALIDATION_FAILED: { status: 400, title: 'Datos inválidos' },
  INVALID_IMAGE: { status: 400, title: 'Imagen inválida' },
  AUTH_REQUIRED: { status: 401, title: 'Debes iniciar sesión' },
  OTP_INVALID: { status: 401, title: 'Código incorrecto o vencido' },
  FORBIDDEN: { status: 403, title: 'No tienes permiso para esta acción' },
  ORIGIN_REJECTED: { status: 403, title: 'Origen no permitido' },
  NOT_FOUND: { status: 404, title: 'No encontrado' },
  ALIAS_TAKEN: { status: 409, title: 'El alias ya está en uso' },
  INVALID_STATE: { status: 409, title: 'La acción no es posible en el estado actual' },
  IDEMPOTENCY_CONFLICT: { status: 409, title: 'La clave de idempotencia ya se usó con otros datos' },
  PAYLOAD_TOO_LARGE: { status: 413, title: 'El archivo es demasiado grande' },
  UNSUPPORTED_MEDIA_TYPE: { status: 415, title: 'Tipo de archivo no permitido' },
  OUT_OF_COVERAGE: { status: 422, title: 'La ubicación está fuera de la cobertura' },
  MEDIA_REQUIRED: { status: 422, title: 'El reporte necesita una foto' },
  RATE_LIMITED: { status: 429, title: 'Demasiadas solicitudes' },
  AI_QUOTA_EXCEEDED: { status: 429, title: 'Alcanzaste tu cuota diaria de análisis' },
  OTP_LOCKED: { status: 429, title: 'Demasiados intentos; pide un código nuevo' },
  INTERNAL_ERROR: { status: 500, title: 'Error interno' },
  EMAIL_CAPACITY_REACHED: { status: 503, title: 'No podemos enviar correos por ahora' },
  SERVICE_DEGRADED: { status: 503, title: 'Servicio temporalmente no disponible' },
};

export interface FieldError {
  readonly field: string;
  readonly message: string;
}

export class ProblemError extends Error {
  constructor(
    readonly code: ProblemCode,
    readonly detail?: string,
    readonly errors?: readonly FieldError[],
    /** Segundos de espera para Retry-After en respuestas 429. Nunca se mezcla con `detail`. */
    readonly retryAfterSeconds?: number,
  ) {
    super(code);
    this.name = 'ProblemError';
  }
}

export interface ProblemBody {
  type: string;
  title: string;
  status: number;
  code: ProblemCode;
  requestId: string;
  detail?: string;
  errors?: readonly FieldError[];
}

export function toProblemBody(error: ProblemError, requestId: string): ProblemBody {
  const { status, title } = PROBLEMS[error.code];
  return {
    type: `/docs/api/errors#${error.code}`,
    title,
    status,
    code: error.code,
    requestId,
    ...(error.detail ? { detail: error.detail } : {}),
    ...(error.errors?.length ? { errors: error.errors } : {}),
  };
}
