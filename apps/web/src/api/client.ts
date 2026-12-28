import type { components, paths } from '@sc/contracts/types';
import createClient from 'openapi-fetch';

export type Me = components['schemas']['Me'];
type ProblemCode = components['schemas']['Problem']['code'];

/** Mismo origen: la cookie de sesión es HttpOnly y viaja sola; aquí no se lee ni se guarda ningún token. */
export const api = createClient<paths>({
  baseUrl: `${window.location.origin}/api/v1`,
  fetch: (request) => globalThis.fetch(request),
});

/** Falla de una llamada: el código del catálogo (docs/API.md) o NETWORK si no hubo respuesta. */
export class ApiFailure extends Error {
  constructor(
    readonly code: ProblemCode | 'NETWORK',
    readonly retryAfterSeconds: number | null = null,
  ) {
    super(code);
  }
}

interface ApiResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** Devuelve los datos o lanza ApiFailure; así cada pantalla maneja un solo tipo de error. */
export async function call<T>(pending: Promise<ApiResult<T>>): Promise<T> {
  const result = await pending.catch(() => {
    throw new ApiFailure('NETWORK');
  });
  if (result.response.ok) return result.data as T;
  const problem = result.error as { code?: ProblemCode } | undefined;
  const retryAfter = Number(result.response.headers.get('retry-after'));
  throw new ApiFailure(problem?.code ?? 'INTERNAL_ERROR', retryAfter > 0 ? retryAfter : null);
}
