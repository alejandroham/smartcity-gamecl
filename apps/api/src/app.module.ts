import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { HealthController } from './health/health.controller';
import { IdentityModule } from './identity/identity.module';
import { OriginGuard } from './platform/auth/origin.guard';
import { SessionGuard } from './platform/auth/session.guard';
import type { Env } from './platform/config/env';
import { ProblemDetailsFilter } from './platform/errors/problem-details.filter';
import { PlatformModule } from './platform/platform.module';
import { RateLimitGuard } from './platform/rate-limit/rate-limit.guard';

@Module({})
export class AppModule {
  static register(env: Env): DynamicModule {
    return {
      module: AppModule,
      imports: [PlatformModule.register(env), IdentityModule],
      controllers: [HealthController],
      providers: [
        // Los guards corren en este orden: el rate limit por usuario necesita la sesión.
        { provide: APP_GUARD, useClass: OriginGuard },
        { provide: APP_GUARD, useClass: SessionGuard },
        { provide: APP_GUARD, useClass: RateLimitGuard },
        { provide: APP_FILTER, useClass: ProblemDetailsFilter },
      ],
    };
  }
}
