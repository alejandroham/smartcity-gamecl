/** Versión vigente de la política de privacidad. Al cambiarla se vuelve a pedir el consentimiento. */
export const CURRENT_POLICY_VERSION = '2026-11-28';

export interface Profile {
  readonly alias: string | null;
  readonly role: string;
  readonly policyVersion: string | null;
}

export function needsOnboarding(profile: Profile): boolean {
  return profile.alias === null || profile.policyVersion !== CURRENT_POLICY_VERSION;
}
