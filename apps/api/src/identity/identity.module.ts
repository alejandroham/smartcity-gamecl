import { Module, type Provider } from '@nestjs/common';
import { SESSION_VERIFIER } from '../platform/auth/session';
import { ENV, type Env } from '../platform/config/env';
import { RATE_LIMITER } from '../platform/rate-limit/rate-limiter';
import { AuthenticateSessionUseCase } from './application/authenticate-session.use-case';
import { ManageAccountUseCase } from './application/manage-account.use-case';
import { RequestOtpUseCase } from './application/request-otp.use-case';
import { VerifyOtpUseCase } from './application/verify-otp.use-case';
import { AuthController } from './http/auth.controller';
import { UsersController } from './http/users.controller';
import { ACCESS_REPOSITORY, ACCOUNT_REPOSITORY, CLOCK, EMAIL_SENDER, IDENTITY_CRYPTO } from './identity.tokens';
import { DrizzleAccessRepository } from './infrastructure/drizzle-access.repository';
import { DrizzleAccountRepository } from './infrastructure/drizzle-account.repository';
import { createEmailSender } from './infrastructure/email-senders';
import { NodeIdentityCrypto } from './infrastructure/node-identity-crypto';

const adapters: Provider[] = [
  { provide: ACCESS_REPOSITORY, useClass: DrizzleAccessRepository },
  { provide: ACCOUNT_REPOSITORY, useClass: DrizzleAccountRepository },
  { provide: IDENTITY_CRYPTO, useFactory: (env: Env) => new NodeIdentityCrypto(env), inject: [ENV] },
  { provide: EMAIL_SENDER, useFactory: (env: Env) => createEmailSender(env.NODE_ENV), inject: [ENV] },
  { provide: CLOCK, useValue: () => new Date() },
];

/** Los casos de uso no conocen Nest: aquí se les entregan sus puertos en el orden del constructor. */
const useCase = <A extends unknown[]>(type: new (...args: A) => object, provide: unknown, ...inject: symbol[]): Provider => ({
  provide: provide as symbol,
  useFactory: (...ports: unknown[]) => new type(...(ports as A)),
  inject,
});

@Module({
  controllers: [AuthController, UsersController],
  providers: [
    ...adapters,
    useCase(RequestOtpUseCase, RequestOtpUseCase, ACCESS_REPOSITORY, IDENTITY_CRYPTO, EMAIL_SENDER, RATE_LIMITER, CLOCK),
    useCase(VerifyOtpUseCase, VerifyOtpUseCase, ACCESS_REPOSITORY, IDENTITY_CRYPTO, CLOCK),
    useCase(ManageAccountUseCase, ManageAccountUseCase, ACCOUNT_REPOSITORY, CLOCK),
    useCase(AuthenticateSessionUseCase, SESSION_VERIFIER, ACCESS_REPOSITORY, IDENTITY_CRYPTO, CLOCK),
  ],
  exports: [SESSION_VERIFIER],
})
export class IdentityModule {}
