import { Inject, Injectable } from '@nestjs/common';
import { eq, inArray } from 'drizzle-orm';
import { Database, isUniqueViolation } from '../../platform/db/database';
import type { AccountRepository } from '../domain/ports';
import type { Profile } from '../domain/profile';
import { auditLogs, otpCodes, privateUserData, publicProfiles, sessions, users } from './tables';

@Injectable()
export class DrizzleAccountRepository implements AccountRepository {
  constructor(@Inject(Database) private readonly database: Database) {}

  async findProfile(userId: string): Promise<Profile | null> {
    const [profile] = await this.database.db
      .select({ alias: publicProfiles.alias, role: users.role, policyVersion: privateUserData.policyVersion })
      .from(users)
      .innerJoin(publicProfiles, eq(publicProfiles.userId, users.id))
      .innerJoin(privateUserData, eq(privateUserData.userId, users.id))
      .where(eq(users.id, userId));
    return profile ?? null;
  }

  async setAlias(userId: string, alias: string, now: Date): Promise<boolean> {
    try {
      await this.database.db.update(publicProfiles).set({ alias, updatedAt: now }).where(eq(publicProfiles.userId, userId));
      return true;
    } catch (error) {
      if (isUniqueViolation(error)) return false;
      throw error;
    }
  }

  async saveConsent(userId: string, policyVersion: string, now: Date): Promise<void> {
    await this.database.db
      .update(privateUserData)
      .set({ policyVersion, consentAt: now, adultConfirmedAt: now })
      .where(eq(privateUserData.userId, userId));
  }

  async deleteAccount(userId: string, now: Date): Promise<void> {
    await this.database.db.transaction(async (tx) => {
      const email = tx.select({ hmac: privateUserData.emailHmac }).from(privateUserData).where(eq(privateUserData.userId, userId));
      await tx.delete(otpCodes).where(inArray(otpCodes.emailHmac, email));
      await tx.delete(sessions).where(eq(sessions.userId, userId));
      await tx.delete(privateUserData).where(eq(privateUserData.userId, userId));
      await tx.delete(publicProfiles).where(eq(publicProfiles.userId, userId));
      const [deleted] = await tx.update(users).set({ status: 'deleted', deletedAt: now }).where(eq(users.id, userId)).returning({ role: users.role });
      if (!deleted) return;
      await tx.insert(auditLogs).values({
        actorId: userId, actorRole: deleted.role, action: 'account.deleted', targetType: 'user', targetId: userId,
      });
    });
  }
}
