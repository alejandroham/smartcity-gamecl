import { useState } from 'react';
import { ApiFailure } from '../api/client';
import { messageFor } from '../api/messages';
import { useSession } from './session';

/** Ejecuta una acción contra la API: evita el doble envío y traduce el error a un mensaje. */
export function useAction() {
  const { signedOut } = useSession();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>): Promise<void> {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(messageFor(failure));
      if (failure instanceof ApiFailure && failure.code === 'AUTH_REQUIRED') signedOut();
    } finally {
      setPending(false);
    }
  }
  return { run, pending, error };
}
