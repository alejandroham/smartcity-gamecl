/** Reglas compartidas sin dependencias: la web las usa sin cargar Zod. */

/** Versión vigente de la política de privacidad. Al cambiarla se vuelve a pedir el consentimiento. */
export const POLICY_VERSION = '2026-12-27';

export const ALIAS = { min: 3, max: 24, pattern: '[a-zA-Z0-9_\\-]+' } as const;
