import { describe, expect, it } from 'vitest';
import { fetchHealth } from './health';

const respond = (status: number, body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('fetchHealth', () => {
  it('devuelve el estado que informa la API', async () => {
    expect(await fetchHealth(respond(200, { status: 'ok' }))).toBe('ok');
    expect(await fetchHealth(respond(200, { status: 'degraded' }))).toBe('degraded');
  });

  it('trata errores HTTP, respuestas raras y fallas de red como no disponible', async () => {
    expect(await fetchHealth(respond(503, { status: 'ok' }))).toBe('unavailable');
    expect(await fetchHealth(respond(200, { status: 'otro' }))).toBe('unavailable');
    const offline = (async () => {
      throw new TypeError('offline');
    }) as unknown as typeof fetch;
    expect(await fetchHealth(offline)).toBe('unavailable');
  });
});
