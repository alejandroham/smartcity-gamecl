import { z } from 'zod';

/**
 * Variables de entorno validadas al arrancar. En H0 solo existen las de ejecución;
 * cada historia agrega las suyas aquí y en .env.example.
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    // Solo los nombres de las variables con problemas, nunca sus valores.
    const names = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Variables de entorno inválidas: ${names}`);
  }
  return parsed.data;
}
