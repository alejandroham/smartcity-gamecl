import type { PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';
import { ProblemError } from '../errors/problem';

/** Valida el cuerpo donde entra. El error nombra el campo, pero nunca repite lo que envió la persona. */
export class ZodBodyPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(body: unknown): T {
    const parsed = this.schema.safeParse(body);
    if (parsed.success) return parsed.data;
    const fields = new Set(parsed.error.issues.map((issue) => issue.path.join('.') || 'body'));
    throw new ProblemError('VALIDATION_FAILED', undefined, [...fields].map((field) => ({ field, message: 'Valor inválido' })));
  }
}
