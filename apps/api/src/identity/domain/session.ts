const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** Una sesión vence a los 7 días sin uso y a los 30 días en total (ADR-0003). */
export const SESSION_IDLE_MS = 7 * DAY_MS;
export const SESSION_TTL_MS = 30 * DAY_MS;
/** El último uso se anota como mucho una vez por hora, para no escribir en cada petición. */
export const SESSION_TOUCH_MS = HOUR_MS;

export interface StoredSession {
  readonly id: string;
  readonly userId: string;
  readonly role: string;
  readonly lastSeenAt: Date;
  readonly expiresAt: Date;
  readonly revokedAt: Date | null;
}

export function isSessionActive(session: StoredSession, now: Date): boolean {
  const idleMs = now.getTime() - session.lastSeenAt.getTime();
  return session.revokedAt === null && now < session.expiresAt && idleMs < SESSION_IDLE_MS;
}

export function needsTouch(session: StoredSession, now: Date): boolean {
  return now.getTime() - session.lastSeenAt.getTime() >= SESSION_TOUCH_MS;
}
