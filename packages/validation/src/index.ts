import { z } from 'zod';
import { ALIAS } from './rules.js';

export { ALIAS, POLICY_VERSION } from './rules.js';

/**
 * Esquemas compartidos entre web y api. Cada uno refleja un esquema de
 * packages/contracts/openapi.yaml; src/contract.test.ts verifica que coincidan.
 */

export const AliasSchema = z
  .string()
  .min(ALIAS.min)
  .max(ALIAS.max)
  .regex(new RegExp(`^${ALIAS.pattern}$`), 'Solo letras, números, guion y guion bajo');

export const GeoPointSchema = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const OtpRequestSchema = z.strictObject({
  email: z.email().max(254),
});

export const OtpVerifySchema = z.strictObject({
  email: z.email().max(254),
  code: z.string().regex(/^[0-9]{6}$/),
});

export const UpdateMeSchema = z.strictObject({ alias: AliasSchema });

export const ConsentSchema = z.strictObject({
  policyVersion: z.string().min(1).max(20),
  isAdult: z.literal(true),
});

export type OtpRequest = z.infer<typeof OtpRequestSchema>;
export type OtpVerify = z.infer<typeof OtpVerifySchema>;
export type UpdateMe = z.infer<typeof UpdateMeSchema>;
export type Consent = z.infer<typeof ConsentSchema>;
