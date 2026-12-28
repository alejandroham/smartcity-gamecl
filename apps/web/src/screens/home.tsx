import { useEffect, useState } from 'react';
import { fetchHealth, type HealthStatus } from '../api/health';
import type { SessionState } from '../session/session';
import { ButtonLink, Screen } from '../ui/ui';

const STATUS_TEXT: Record<HealthStatus | 'loading', string> = {
  loading: 'Revisando el servicio…',
  ok: 'Servicio operativo',
  degraded: 'Servicio con problemas',
  unavailable: 'No pudimos conectar con el servicio. Intenta de nuevo en unos minutos.',
};

/** Inicio provisorio: el mapa ocupa este lugar en HU-405. */
export function HomeScreen({ state }: { state: SessionState }) {
  const [status, setStatus] = useState<HealthStatus | 'loading'>('loading');
  useEffect(() => {
    void fetchHealth().then(setStatus);
  }, []);
  return (
    <Screen title="smartcity-gamecl">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">San Pedro de la Paz</p>
        <p className="mt-2 text-slate-700">
          Reporta problemas de tu barrio, ayuda a priorizarlos y gana experiencia cuidando la ciudad.
        </p>
      </div>
      {state.status === 'signedIn' ? (
        <>
          <p className="text-xl font-bold">Hola, {state.me.alias}</p>
          <ButtonLink href="/cuenta">Mi cuenta</ButtonLink>
        </>
      ) : (
        <ButtonLink href="/ingresar">Ingresar</ButtonLink>
      )}
      <section aria-labelledby="estado" className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id="estado" className="text-sm font-semibold text-slate-600">
          Estado
        </h2>
        <p role="status" className="mt-1">
          {STATUS_TEXT[status]}
        </p>
      </section>
      <a href="/docs/api/" className="inline-flex min-h-11 items-center font-semibold text-teal-800 underline">
        Ver especificación de la API
      </a>
      <ButtonLink href="/privacidad" tone="secondary">
        Política de privacidad
      </ButtonLink>
    </Screen>
  );
}
