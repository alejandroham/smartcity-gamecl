import { describe, expect, it } from 'vitest';
import { trustProxySetting } from './app';

describe('trustProxySetting', () => {
  it('fuera de Vercel no confía en X-Forwarded-For: req.ip sería falsificable', () => {
    expect(trustProxySetting({})).toBe(false);
    expect(trustProxySetting({ VERCEL: '0' })).toBe(false);
  });

  it('en Vercel confía solo en el salto del proxy de Vercel, que reescribe la cabecera', () => {
    expect(trustProxySetting({ VERCEL: '1' })).toBe(1);
  });
});
