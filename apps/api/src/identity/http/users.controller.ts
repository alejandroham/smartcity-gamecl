import { Body, Controller, Delete, Get, HttpCode, Inject, Patch, Post, Res } from '@nestjs/common';
import { type Consent, ConsentSchema, type UpdateMe, UpdateMeSchema } from '@sc/validation';
import type { Response } from 'express';
import type { Session } from '../../platform/auth/session';
import { CurrentSession, SESSION_COOKIE } from '../../platform/auth/session.guard';
import { ZodBodyPipe } from '../../platform/http/zod-body.pipe';
import { type Me, ManageAccountUseCase } from '../application/manage-account.use-case';
import { COOKIE_OPTIONS } from './auth.controller';

@Controller('users/me')
export class UsersController {
  constructor(@Inject(ManageAccountUseCase) private readonly account: ManageAccountUseCase) {}

  @Get()
  getMe(@CurrentSession() session: Session): Promise<Me> {
    return this.account.getMe(session.userId);
  }

  @Patch()
  updateMe(@CurrentSession() session: Session, @Body(new ZodBodyPipe(UpdateMeSchema)) body: UpdateMe): Promise<Me> {
    return this.account.changeAlias(session.userId, body.alias);
  }

  @Post('consent')
  @HttpCode(204)
  giveConsent(@CurrentSession() session: Session, @Body(new ZodBodyPipe(ConsentSchema)) body: Consent): Promise<void> {
    return this.account.giveConsent(session.userId, body.policyVersion);
  }

  @Delete()
  @HttpCode(204)
  async deleteMe(@CurrentSession() session: Session, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.account.deleteAccount(session.userId);
    response.clearCookie(SESSION_COOKIE, COOKIE_OPTIONS);
  }
}
