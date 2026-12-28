import { describe, expect, it } from 'vitest';
import { readSessionCookie } from './session.guard';

describe('readSessionCookie', () => {
  it('lee la cookie de sesión entre otras', () => {
    expect(readSessionCookie('a=1; __Host-session=abc; b=2')).toBe('abc');
  });
  it('devuelve null si no hay cookie o viene vacía', () => {
    expect(readSessionCookie(undefined)).toBeNull();
    expect(readSessionCookie('a=1')).toBeNull();
    expect(readSessionCookie('__Host-session=')).toBeNull();
  });
  it('no confunde cookies con nombre parecido', () => {
    expect(readSessionCookie('x__Host-session=abc')).toBeNull();
  });
});
