import { Body, Controller, HttpCode, Inject, Post, Res } from '@nestjs/common';
import { type OtpRequest, OtpRequestSchema, type OtpVerify, OtpVerifySchema } from '@sc/validation';
import type { CookieOptions, Response } from 'express';
import { Public } from '../../platform/auth/public.decorator';
import type { Session } from '../../platform/auth/session';
import { CurrentSession, SESSION_COOKIE } from '../../platform/auth/session.guard';
import { ZodBodyPipe } from '../../platform/http/zod-body.pipe';
import { IpRateLimit } from '../../platform/rate-limit/rate-limit.guard';
import { type Me, ManageAccountUseCase } from '../application/manage-account.use-case';
import { RequestOtpUseCase } from '../application/request-otp.use-case';
import { VerifyOtpUseCase } from '../application/verify-otp.use-case';
import type { AccessRepository } from '../domain/ports';
import { SESSION_TTL_MS } from '../domain/session';
import { ACCESS_REPOSITORY } from '../identity.tokens';

/** El prefijo __Host- exige Secure, Path=/ y no llevar Domain. */
export const COOKIE_OPTIONS: CookieOptions = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' };

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(RequestOtpUseCase) private readonly requestOtp: RequestOtpUseCase,
    @Inject(VerifyOtpUseCase) private readonly verifyOtp: VerifyOtpUseCase,
    @Inject(ManageAccountUseCase) private readonly account: ManageAccountUseCase,
    @Inject(ACCESS_REPOSITORY) private readonly access: AccessRepository,
  ) {}

  @Public()
  @IpRateLimit('otp_request_ip')
  @Post('otp/request')
  @HttpCode(202)
  async request(@Body(new ZodBodyPipe(OtpRequestSchema)) body: OtpRequest): Promise<{ message: string }> {
    await this.requestOtp.execute(body.email);
    return { message: 'Si el correo es válido, te enviamos un código.' };
  }

  @Public()
  @IpRateLimit('otp_verify_ip')
  @Post('otp/verify')
  @HttpCode(200)
  async verify(
    @Body(new ZodBodyPipe(OtpVerifySchema)) body: OtpVerify,
    @Res({ passthrough: true }) response: Response,
  ): Promise<Me> {
    const { userId, token } = await this.verifyOtp.execute(body.email, body.code);
    response.cookie(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, maxAge: SESSION_TTL_MS });
    return this.account.getMe(userId);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@CurrentSession() session: Session, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.access.revokeSession(session.id, new Date());
    response.clearCookie(SESSION_COOKIE, COOKIE_OPTIONS);
  }
}
