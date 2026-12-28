import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, gte, isNull, lt, sql } from 'drizzle-orm';
import { Database } from '../../platform/db/database';
import { OTP_MAX_ATTEMPTS } from '../domain/otp';
import type { AccessRepository, OtpAttempt, SignIn } from '../domain/ports';
import type { StoredSession } from '../domain/session';
import { otpCodes, privateUserData, publicProfiles, sessions, users } from './tables';

const DAY_MS = 86_400_000;
const daysBefore = (now: Date, days: number) => new Date(now.getTime() - days * DAY_MS);

const openOtp = (emailHmac: Buffer, now: Date) =>
  and(eq(otpCodes.emailHmac, emailHmac), isNull(otpCodes.consumedAt), gt(otpCodes.expiresAt, now));

type Tx = Parameters<Parameters<Database['db']['transaction']>[0]>[0];

@Injectable()
export class DrizzleAccessRepository implements AccessRepository {
  constructor(@Inject(Database) private readonly database: Database) {}

  async replaceOtp(otp: Parameters<AccessRepository['replaceOtp']>[0]): Promise<void> {
    const { id, codeHash, createdAt, expiresAt } = otp;
    await this.database.db.insert(otpCodes).values(otp).onConflictDoUpdate({
      target: otpCodes.emailHmac,
      targetWhere: isNull(otpCodes.consumedAt),
      set: { id, codeHash, createdAt, expiresAt, attempts: 0 },
    });
  }

  async spendOtpAttempt(emailHmac: Buffer, now: Date): Promise<OtpAttempt | null> {
    const [spent] = await this.database.db
      .update(otpCodes)
      .set({ attempts: sql`${otpCodes.attempts} + 1` })
      .where(and(openOtp(emailHmac, now), lt(otpCodes.attempts, OTP_MAX_ATTEMPTS)))
      .returning({ id: otpCodes.id, codeHash: otpCodes.codeHash, attempts: otpCodes.attempts });
    return spent ?? null;
  }

  async hasLockedOtp(emailHmac: Buffer, now: Date): Promise<boolean> {
    const locked = await this.database.db
      .select({ id: otpCodes.id })
      .from(otpCodes)
      .where(and(openOtp(emailHmac, now), gte(otpCodes.attempts, OTP_MAX_ATTEMPTS)));
    return locked.length > 0;
  }

  async signIn(signIn: SignIn): Promise<{ userId: string } | null> {
    const { createdAt } = signIn.session;
    return this.database.db.transaction(async (tx) => {
      const consumed = await tx
        .update(otpCodes)
        .set({ consumedAt: createdAt })
        .where(and(eq(otpCodes.id, signIn.otpId), isNull(otpCodes.consumedAt)))
        .returning({ id: otpCodes.id });
      if (consumed.length === 0) return null;
      const userId = (await findUserId(tx, signIn.emailHmac)) ?? (await createUser(tx, signIn));
      await tx.insert(sessions).values({ ...signIn.session, userId, lastSeenAt: createdAt });
      return { userId };
    });
  }

  async findSession(tokenHash: Buffer): Promise<StoredSession | null> {
    const [found] = await this.database.db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        role: users.role,
        lastSeenAt: sessions.lastSeenAt,
        expiresAt: sessions.expiresAt,
        revokedAt: sessions.revokedAt,
      })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), eq(users.status, 'active')));
    return found ?? null;
  }

  async touchSession(id: string, now: Date): Promise<void> {
    await this.database.db.update(sessions).set({ lastSeenAt: now }).where(eq(sessions.id, id));
  }

  async revokeSession(id: string, now: Date): Promise<void> {
    await this.database.db.update(sessions).set({ revokedAt: now }).where(eq(sessions.id, id));
  }

  async purgeExpired(now: Date): Promise<void> {
    await this.database.db.delete(otpCodes).where(lt(otpCodes.createdAt, daysBefore(now, 1)));
    await this.database.db.delete(sessions).where(lt(sessions.expiresAt, daysBefore(now, 30)));
    await this.database.db.execute(sql`DELETE FROM rate_limit_buckets WHERE expires_at < ${now.toISOString()}`);
  }
}

async function findUserId(tx: Tx, emailHmac: Buffer): Promise<string | undefined> {
  const [found] = await tx
    .select({ userId: privateUserData.userId })
    .from(privateUserData)
    .where(eq(privateUserData.emailHmac, emailHmac));
  return found?.userId;
}

async function createUser(tx: Tx, { newUserId, emailEncrypted, emailHmac }: SignIn): Promise<string> {
  await tx.insert(users).values({ id: newUserId });
  await tx.insert(privateUserData).values({ userId: newUserId, emailEncrypted, emailHmac });
  await tx.insert(publicProfiles).values({ userId: newUserId });
  return newUserId;
}
