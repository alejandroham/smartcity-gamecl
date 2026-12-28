import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { ENV, type Env } from '../config/env';
import { ProblemError } from '../errors/problem';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * CSRF (ADR-0003): una escritura con un Origin ajeno se rechaza. Los navegadores siempre lo envían al
 * escribir; sin Origin es un cliente que no es navegador (Postman) y no hay cookie ajena que robar.
 */
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(@Inject(ENV) private readonly env: Env) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;
    const foreign = origin !== undefined && origin !== new URL(this.env.APP_ORIGIN).origin;
    if (foreign && !SAFE_METHODS.includes(request.method)) throw new ProblemError('ORIGIN_REJECTED');
    return true;
  }
}
