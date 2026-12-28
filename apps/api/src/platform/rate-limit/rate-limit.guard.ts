import { type CanActivate, type ExecutionContext, Inject, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../auth/session.guard';
import { enforceRateLimit, RATE_LIMITER, type RateLimiter, type RateRule } from './rate-limiter';

export const IP_RATE_RULE = 'ipRateRule';

/** Límite por IP para una ruta pública. Las rutas con sesión ya llevan el límite por usuario. */
export const IpRateLimit = (rule: RateRule) => SetMetadata(IP_RATE_RULE, rule);

/** Va después de SessionGuard: toda petición con sesión cuenta contra su usuario. */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(RATE_LIMITER) private readonly limiter: RateLimiter,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const ipRule = this.reflector.get<RateRule | undefined>(IP_RATE_RULE, context.getHandler());
    if (ipRule) await enforceRateLimit(this.limiter, ipRule, request.ip ?? 'sin-ip');
    if (request.session) await enforceRateLimit(this.limiter, 'default_user', request.session.userId);
    return true;
  }
}
