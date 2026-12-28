import { POLICY_VERSION } from '@sc/validation';

export interface Profile {
  readonly alias: string | null;
  readonly role: string;
  readonly policyVersion: string | null;
}

export function needsOnboarding(profile: Profile): boolean {
  return profile.alias === null || profile.policyVersion !== POLICY_VERSION;
}
