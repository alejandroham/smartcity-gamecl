import { type CanActivate, createParamDecorator, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ProblemError } from '../errors/problem';
import { IS_PUBLIC } from './public.decorator';
import { type Session, SESSION_VERIFIER, type SessionVerifier } from './session';

export const SESSION_COOKIE = '__Host-session';

export type AuthenticatedRequest = Request & { session?: Session };

export function readSessionCookie(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const value = match?.slice(SESSION_COOKIE.length + 1);
  return value ? value : null;
}

/** Sesión de la petición actual. Solo en rutas privadas: el guard ya la verificó. */
export const CurrentSession = createParamDecorator((_: unknown, context: ExecutionContext): Session => {
  const { session } = context.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!session) throw new ProblemError('AUTH_REQUIRED');
  return session;
});

/** Default-deny (ADR-0003): toda ruta exige sesión salvo las marcadas con @Public(). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(SESSION_VERIFIER) private readonly verifier: SessionVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readSessionCookie(request.headers.cookie);
    const session = token ? await this.verifier.verify(token) : null;
    if (!session) throw new ProblemError('AUTH_REQUIRED');
    request.session = session;
    return true;
  }
}
