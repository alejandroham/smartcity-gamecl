import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ProblemError } from '../errors/problem';
import { IS_PUBLIC } from './public.decorator';

export const SESSION_COOKIE = '__Host-session';

/** Puerto: resuelve un token de sesión a un usuario. La implementación real llega con HU-101. */
export interface SessionVerifier {
  verify(token: string): Promise<{ userId: string; role: string } | null>;
}
export const SESSION_VERIFIER = Symbol('SessionVerifier');

/** Mientras no existan sesiones, ninguna es válida: todo lo privado responde 401. */
export class NoSessionsVerifier implements SessionVerifier {
  async verify(): Promise<null> {
    return null;
  }
}

export function readSessionCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const value = match?.slice(SESSION_COOKIE.length + 1);
  return value ? value : null;
}

/** Default-deny (ADR-0003): toda ruta exige sesión salvo las marcadas con @Public(). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(SESSION_VERIFIER) private readonly verifier: SessionVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { session?: unknown }>();
    const token = readSessionCookie(request.headers.cookie);
    const session = token ? await this.verifier.verify(token) : null;
    if (!session) throw new ProblemError('AUTH_REQUIRED');
    request.session = session;
    return true;
  }
}
