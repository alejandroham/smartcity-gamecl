import { z } from 'zod';

/** Clave de 32 bytes en base64: `openssl rand -base64 32`. */
const SecretKey = z.string().transform((value, ctx) => {
  const key = Buffer.from(value, 'base64');
  if (key.length === 32) return key;
  ctx.addIssue({ code: 'custom', message: 'Debe tener 32 bytes en base64' });
  return z.NEVER;
});

/** Variables de entorno validadas al arrancar. Cada historia agrega las suyas aquí y en .env.example. */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_ORIGIN: z.url(),
  DATABASE_URL: z.url(),
  SESSION_SECRET: SecretKey,
  OTP_HMAC_SECRET: SecretKey,
  PII_ENCRYPTION_KEY: SecretKey,
  PII_HMAC_KEY: SecretKey,
  RATE_LIMIT_HMAC_KEY: SecretKey,
});

export type Env = z.infer<typeof EnvSchema>;
export const ENV = Symbol('Env');

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    // Solo los nombres de las variables con problemas, nunca sus valores.
    const names = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Variables de entorno inválidas: ${names}. En local las crea "pnpm db:local setup".`);
  }
  return parsed.data;
}
