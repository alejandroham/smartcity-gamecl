import { POLICY_VERSION } from '@sc/validation';
import { levelFor } from '../../game/domain/level';
import { ProblemError } from '../../platform/errors/problem';
import type { AccountRepository, Clock } from '../domain/ports';
import { needsOnboarding } from '../domain/profile';

export interface Me {
  alias: string | null;
  level: { number: number; name: string; minXp: number; nextLevelXp: number | null };
  xp: number;
  role: string;
  needsOnboarding: boolean;
}

/** Perfil propio, alias, consentimiento y borrado de cuenta (HU-105, HU-106 y HU-108). */
export class ManageAccountUseCase {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly clock: Clock,
  ) {}

  /** Lista blanca: nunca incluye el correo ni el id interno. */
  async getMe(userId: string): Promise<Me> {
    const profile = await this.accounts.findProfile(userId);
    if (!profile) throw new ProblemError('AUTH_REQUIRED');
    const xp = 0; // El ledger de XP llega con HU-601.
    return { alias: profile.alias, level: levelFor(xp), xp, role: profile.role, needsOnboarding: needsOnboarding(profile) };
  }

  async changeAlias(userId: string, alias: string): Promise<Me> {
    if (!(await this.accounts.setAlias(userId, alias, this.clock()))) throw new ProblemError('ALIAS_TAKEN');
    return this.getMe(userId);
  }

  async giveConsent(userId: string, policyVersion: string): Promise<void> {
    if (policyVersion !== POLICY_VERSION) {
      throw new ProblemError('VALIDATION_FAILED', undefined, [
        { field: 'policyVersion', message: 'No es la versión vigente de la política' },
      ]);
    }
    await this.accounts.saveConsent(userId, policyVersion, this.clock());
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.accounts.deleteAccount(userId, this.clock());
  }
}
