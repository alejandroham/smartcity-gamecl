export type HealthStatus = 'ok' | 'degraded' | 'unavailable';

/** Consulta GET /api/v1/health en el mismo origen. Sin claves ni tokens: solo la API los tiene. */
export async function fetchHealth(fetcher: typeof fetch = fetch): Promise<HealthStatus> {
  try {
    const res = await fetcher('/api/v1/health', { headers: { accept: 'application/json' } });
    if (!res.ok) return 'unavailable';
    const body = (await res.json()) as { status?: unknown };
    return body.status === 'ok' || body.status === 'degraded' ? body.status : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
