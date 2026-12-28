import { randomUUID } from 'node:crypto';
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { PROBLEMS, ProblemCode, ProblemError, toProblemBody } from './problem';

const STATUS_TO_CODE: Readonly<Record<number, ProblemCode>> = {
  400: 'VALIDATION_FAILED',
  401: 'AUTH_REQUIRED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  429: 'RATE_LIMITED',
};

// x-vercel-id lo pone el proxy de Vercel; fuera de Vercel lo controla el cliente.
const SAFE_REQUEST_ID = /^[A-Za-z0-9:_-]{1,128}$/;

/** Id de la petición para logs y respuesta. Solo confía en x-vercel-id en Vercel y con formato seguro. */
export function resolveRequestId(vercelId: string | undefined, onVercel: boolean): string {
  return onVercel && vercelId && SAFE_REQUEST_ID.test(vercelId) ? vercelId : randomUUID();
}

/** Valor de Retry-After para cualquier 429 que traiga segundos enteros positivos. */
export function retryAfterHeader(problem: ProblemError): string | undefined {
  const seconds = problem.retryAfterSeconds;
  const valid = seconds !== undefined && Number.isInteger(seconds) && seconds > 0;
  return PROBLEMS[problem.code].status === 429 && valid ? String(seconds) : undefined;
}

/** Traduce cualquier excepción a RFC 9457 sin filtrar mensajes internos, SQL ni trazas. */
export function toProblemError(exception: unknown): ProblemError {
  if (exception instanceof ProblemError) return exception;
  if (exception instanceof HttpException) {
    return new ProblemError(STATUS_TO_CODE[exception.getStatus()] ?? 'INTERNAL_ERROR');
  }
  return new ProblemError('INTERNAL_ERROR');
}

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Problem');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const requestId = resolveRequestId(request.header('x-vercel-id'), process.env.VERCEL === '1');
    const problem = toProblemError(exception);
    const body = toProblemBody(problem, requestId);

    if (body.status >= 500) {
      // Solo el tipo de error y el requestId: nunca el cuerpo de la petición ni datos personales.
      this.logger.error(`${body.code} requestId=${requestId} ${exception instanceof Error ? exception.name : 'unknown'}`);
    }
    const retryAfter = retryAfterHeader(problem);
    if (retryAfter) response.setHeader('Retry-After', retryAfter);

    response.status(body.status).type('application/problem+json').send(JSON.stringify(body));
  }
}
