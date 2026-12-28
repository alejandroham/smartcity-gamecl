import { describe, expect, it } from 'vitest';
import { loadEnv } from './env';

describe('loadEnv', () => {
  it('aplica valores por defecto', () => {
    expect(loadEnv({})).toEqual({ NODE_ENV: 'development', PORT: 3000 });
  });
  it('rechaza valores inválidos sin mostrar el valor', () => {
    expect(() => loadEnv({ PORT: 'secreto-123' })).toThrow('Variables de entorno inválidas: PORT');
    expect(() => loadEnv({ PORT: 'secreto-123' })).not.toThrow(/secreto-123/);
  });
});
