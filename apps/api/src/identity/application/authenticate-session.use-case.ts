import type { Session, SessionVerifier } from '../../platform/auth/session';
import type { AccessRepository, Clock, IdentityCrypto } from '../domain/ports';
import { isSessionActive, needsTouch } from '../domain/session';

/** Resuelve la cookie a una sesión vigente (HU-104). */
export class AuthenticateSessionUseCase implements SessionVerifier {
  constructor(
    private readonly access: AccessRepository,
    private readonly crypto: IdentityCrypto,
    private readonly clock: Clock,
  ) {}

  async verify(token: string): Promise<Session | null> {
    const now = this.clock();
    const stored = await this.access.findSession(this.crypto.hashSessionToken(token));
    if (!stored || !isSessionActive(stored, now)) return null;
    if (needsTouch(stored, now)) await this.access.touchSession(stored.id, now);
    return { id: stored.id, userId: stored.userId, role: stored.role };
  }
}
