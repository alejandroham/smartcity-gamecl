import { useEffect, useState } from 'react';
import { fetchHealth, type HealthStatus } from './api/health';

const STATUS_TEXT: Record<HealthStatus | 'loading', string> = {
  loading: 'Revisando el servicio…',
  ok: 'Servicio operativo',
  degraded: 'Servicio con problemas',
  unavailable: 'No pudimos conectar con el servicio. Intenta de nuevo en unos minutos.',
};

export function App() {
  const [status, setStatus] = useState<HealthStatus | 'loading'>('loading');

  useEffect(() => {
    void fetchHealth().then(setStatus);
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 bg-slate-50 px-4 py-10 text-slate-900">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">San Pedro de la Paz</p>
        <h1 className="mt-1 text-3xl font-bold">smartcity-gamecl</h1>
        <p className="mt-3 text-base text-slate-700">
          Reporta problemas de tu barrio, ayuda a priorizarlos y gana experiencia cuidando la ciudad.
        </p>
      </header>

      <section aria-labelledby="estado" className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id="estado" className="text-sm font-semibold text-slate-600">
          Estado
        </h2>
        <p role="status" aria-live="polite" className="mt-1 text-base">
          {STATUS_TEXT[status]}
        </p>
      </section>

      <a
        href="/docs/api/"
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal-900"
      >
        Ver especificación de la API
      </a>
    </main>
  );
}
