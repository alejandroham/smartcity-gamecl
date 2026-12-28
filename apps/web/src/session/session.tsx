import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiFailure, call, type Me } from '../api/client';

export type SessionState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'anonymous' }
  | { status: 'signedIn'; me: Me };

interface SessionContextValue {
  state: SessionState;
  reload: () => Promise<void>;
  signedIn: (me: Me) => void;
  signedOut: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

async function loadSession(): Promise<SessionState> {
  try {
    return { status: 'signedIn', me: await call(api.GET('/users/me')) };
  } catch (error) {
    const anonymous = error instanceof ApiFailure && error.code === 'AUTH_REQUIRED';
    return anonymous ? { status: 'anonymous' } : { status: 'error', error };
  }
}

/** Quién está usando la app. Se pregunta a la API al abrir; el navegador no guarda nada. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  const reload = useCallback(async () => {
    setState({ status: 'loading' });
    setState(await loadSession());
  }, []);
  useEffect(() => {
    void loadSession().then(setState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      reload,
      signedIn: (me: Me) => setState({ status: 'signedIn', me }),
      signedOut: () => setState({ status: 'anonymous' }),
    }),
    [state, reload],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession necesita SessionProvider');
  return value;
}
