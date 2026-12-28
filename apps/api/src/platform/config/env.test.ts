import { describe, expect, it } from 'vitest';
import { testEnvSource } from '../../../test/env';
import { loadEnv } from './env';

describe('loadEnv', () => {
  it('aplica valores por defecto y decodifica las claves', () => {
    const env = loadEnv({ ...testEnvSource(), NODE_ENV: undefined });
    expect(env).toMatchObject({ NODE_ENV: 'development', PORT: 3000 });
    expect(env.PII_ENCRYPTION_KEY).toHaveLength(32);
  });
  it('rechaza valores inválidos sin mostrar el valor', () => {
    const load = () => loadEnv({ ...testEnvSource(), PORT: 'secreto-123' });
    expect(load).toThrow('Variables de entorno inválidas: PORT');
    expect(load).not.toThrow(/secreto-123/);
  });
  it('rechaza una clave corta sin mostrarla', () => {
    const load = () => loadEnv({ ...testEnvSource(), PII_HMAC_KEY: 'Y29ydGE=' });
    expect(load).toThrow('Variables de entorno inválidas: PII_HMAC_KEY');
    expect(load).not.toThrow(/Y29ydGE/);
  });
  it('no arranca sin las claves', () => {
    expect(() => loadEnv({})).toThrow(/SESSION_SECRET/);
  });
});
