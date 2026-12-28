import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { HealthController } from './health/health.controller';
import { NoSessionsVerifier, SESSION_VERIFIER, SessionGuard } from './platform/auth/session.guard';
import { ProblemDetailsFilter } from './platform/errors/problem-details.filter';

@Module({
  controllers: [HealthController],
  providers: [
    { provide: SESSION_VERIFIER, useClass: NoSessionsVerifier },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ProblemDetailsFilter },
  ],
})
export class AppModule {}
