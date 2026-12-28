import { type DynamicModule, Global, Module } from '@nestjs/common';
import { ENV, type Env } from './config/env';
import { Database } from './db/database';
import { PostgresRateLimiter } from './rate-limit/postgres-rate-limiter';
import { RATE_LIMITER } from './rate-limit/rate-limiter';

/** Configuración, base de datos y rate limit, disponibles en todos los módulos. */
@Global()
@Module({})
export class PlatformModule {
  static register(env: Env): DynamicModule {
    return {
      module: PlatformModule,
      providers: [{ provide: ENV, useValue: env }, Database, { provide: RATE_LIMITER, useClass: PostgresRateLimiter }],
      exports: [ENV, Database, RATE_LIMITER],
    };
  }
}
