import { pgTable, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { bytea } from '../../platform/db/database';

// Reflejan database/migrations/0003_identidad.sql, que es la fuente de verdad del esquema.
const instant = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  role: text('role').notNull().default('citizen'),
  status: text('status').notNull().default('active'),
  deletedAt: instant('deleted_at'),
});

export const privateUserData = pgTable('private_user_data', {
  userId: uuid('user_id').primaryKey(),
  emailEncrypted: bytea('email_encrypted').notNull(),
  emailHmac: bytea('email_hmac').notNull(),
  policyVersion: text('policy_version'),
  consentAt: instant('consent_at'),
  adultConfirmedAt: instant('adult_confirmed_at'),
});

export const publicProfiles = pgTable('public_profiles', {
  userId: uuid('user_id').primaryKey(),
  alias: text('alias'),
  updatedAt: instant('updated_at').notNull().defaultNow(),
});

export const otpCodes = pgTable('otp_codes', {
  id: uuid('id').primaryKey(),
  emailHmac: bytea('email_hmac').notNull(),
  codeHash: bytea('code_hash').notNull(),
  attempts: smallint('attempts').notNull().default(0),
  createdAt: instant('created_at').notNull(),
  expiresAt: instant('expires_at').notNull(),
  consumedAt: instant('consumed_at'),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').notNull(),
  tokenHash: bytea('token_hash').notNull(),
  createdAt: instant('created_at').notNull(),
  lastSeenAt: instant('last_seen_at').notNull(),
  expiresAt: instant('expires_at').notNull(),
  revokedAt: instant('revoked_at'),
});

export const auditLogs = pgTable('audit_logs', {
  actorId: uuid('actor_id'),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
});
