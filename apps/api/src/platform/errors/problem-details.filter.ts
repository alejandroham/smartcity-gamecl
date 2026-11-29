import { randomUUID } from 'node:crypto';
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ProblemCode, ProblemError, toProblemBody } from './problem';

const STATUS_TO_CODE: Readonly<Record<number, ProblemCode>> = {
  400: 'VALIDATION_FAILED',
  401: 'AUTH_REQUIRED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  429: 'RATE_LIMITED',
};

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
    const requestId = request.header('x-vercel-id') ?? randomUUID();
    const problem = toProblemError(exception);
    const body = toProblemBody(problem, requestId);

    if (body.status >= 500) {
      // Solo el tipo de error y el requestId: nunca el cuerpo de la petición ni datos personales.
      this.logger.error(`${body.code} requestId=${requestId} ${exception instanceof Error ? exception.name : 'unknown'}`);
    }
    if (problem.code === 'RATE_LIMITED' && problem.detail) response.setHeader('Retry-After', problem.detail);

    response.status(body.status).type('application/problem+json').send(JSON.stringify(body));
  }
}
