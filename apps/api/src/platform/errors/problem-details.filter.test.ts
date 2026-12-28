import { HttpException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ProblemError, toProblemBody } from './problem';
import { resolveRequestId, retryAfterHeader, toProblemError } from './problem-details.filter';

describe('toProblemError', () => {
  it('un error desconocido es INTERNAL_ERROR y no conserva su mensaje', () => {
    const problem = toProblemError(new Error('SELECT * FROM private_user_data'));
    const body = toProblemBody(problem, 'req-1');
    expect(body).toEqual({
      type: '/docs/api/errors#INTERNAL_ERROR',
      title: 'Error interno',
      status: 500,
      code: 'INTERNAL_ERROR',
      requestId: 'req-1',
    });
  });

  it('las excepciones HTTP de Nest se traducen a su código', () => {
    expect(toProblemError(new NotFoundException()).code).toBe('NOT_FOUND');
    expect(toProblemError(new HttpException('x', 429)).code).toBe('RATE_LIMITED');
    expect(toProblemError(new HttpException('x', 418)).code).toBe('INTERNAL_ERROR');
  });

  it('un ProblemError conserva su código, detalle y errores de campo', () => {
    const problem = new ProblemError('VALIDATION_FAILED', 'Revisa los campos', [{ field: 'alias', message: 'Muy corto' }]);
    expect(toProblemBody(problem, 'r')).toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      detail: 'Revisa los campos',
      errors: [{ field: 'alias', message: 'Muy corto' }],
    });
  });
});

describe('resolveRequestId', () => {
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  it('fuera de Vercel ignora x-vercel-id: lo controla el cliente', () => {
    expect(resolveRequestId('attacker-controlled', false)).toMatch(UUID);
  });

  it('en Vercel usa x-vercel-id solo si tiene un formato seguro', () => {
    expect(resolveRequestId('gru1::iad1::abc12-1700000000000-a1b2c3', true)).toBe('gru1::iad1::abc12-1700000000000-a1b2c3');
    expect(resolveRequestId('x\ny <script>', true)).toMatch(UUID);
    expect(resolveRequestId('a'.repeat(200), true)).toMatch(UUID);
    expect(resolveRequestId(undefined, true)).toMatch(UUID);
  });
});

describe('retryAfterHeader', () => {
  it('toda respuesta 429 con segundos de espera lleva Retry-After numérico', () => {
    expect(retryAfterHeader(new ProblemError('RATE_LIMITED', 'Intenta en un minuto', undefined, 60))).toBe('60');
    expect(retryAfterHeader(new ProblemError('AI_QUOTA_EXCEEDED', undefined, undefined, 3600))).toBe('3600');
    expect(retryAfterHeader(new ProblemError('OTP_LOCKED', undefined, undefined, 900))).toBe('900');
  });

  it('el detalle legible nunca se usa como cabecera', () => {
    expect(retryAfterHeader(new ProblemError('RATE_LIMITED', 'Intenta en un minuto'))).toBeUndefined();
  });

  it('no aplica a respuestas que no son 429 ni a valores inválidos', () => {
    expect(retryAfterHeader(new ProblemError('NOT_FOUND', undefined, undefined, 60))).toBeUndefined();
    expect(retryAfterHeader(new ProblemError('RATE_LIMITED', undefined, undefined, -1))).toBeUndefined();
    expect(retryAfterHeader(new ProblemError('RATE_LIMITED', undefined, undefined, 1.5))).toBeUndefined();
  });
});
