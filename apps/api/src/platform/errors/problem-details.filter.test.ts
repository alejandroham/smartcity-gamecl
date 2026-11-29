import { HttpException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ProblemError, toProblemBody } from './problem';
import { toProblemError } from './problem-details.filter';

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
