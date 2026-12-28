import { type FormEvent, useState } from 'react';
import { api, call, type Me } from '../api/client';
import { useSession } from '../session/session';
import { useAction } from '../session/use-action';
import { AliasField } from '../ui/alias-field';
import { Button, ButtonLink, ErrorMessage, Screen } from '../ui/ui';

const CARD = 'flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4';

export function AccountScreen({ me }: { me: Me }) {
  return (
    <Screen title="Mi cuenta" back>
      <section aria-labelledby="progreso" className={CARD}>
        <h2 id="progreso" className="text-xl font-bold">
          {me.alias ?? 'Sin alias'}
        </h2>
        <p>
          Nivel {me.level.number}: {me.level.name} · {me.xp} XP
        </p>
      </section>
      {me.needsOnboarding ? <ButtonLink href="/registro">Completar mi registro</ButtonLink> : <AliasForm alias={me.alias ?? ''} />}
      <LogoutButton />
      <DeleteAccount />
      <ButtonLink href="/privacidad" tone="secondary">
        Política de privacidad
      </ButtonLink>
    </Screen>
  );
}

function AliasForm({ alias: current }: { alias: string }) {
  const { signedIn } = useSession();
  const { run, pending, error } = useAction();
  const [alias, setAlias] = useState(current);
  const [saved, setSaved] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    void run(async () => {
      signedIn(await call(api.PATCH('/users/me', { body: { alias } })));
      setSaved(true);
    });
  }
  return (
    <form onSubmit={submit} className={CARD}>
      <AliasField value={alias} onChange={setAlias} />
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" disabled={pending || alias === current}>
        Cambiar alias
      </Button>
      <p role="status">{saved && 'Alias actualizado.'}</p>
    </form>
  );
}

function LogoutButton() {
  const { signedOut } = useSession();
  const { run, pending, error } = useAction();
  return (
    <>
      <Button
        tone="secondary"
        disabled={pending}
        onClick={() =>
          void run(async () => {
            await call(api.POST('/auth/logout'));
            signedOut();
          })
        }
      >
        Cerrar sesión
      </Button>
      <ErrorMessage>{error}</ErrorMessage>
    </>
  );
}

function DeleteAccount() {
  const { signedOut } = useSession();
  const { run, pending, error } = useAction();
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <Button tone="secondary" onClick={() => setConfirming(true)}>
        Eliminar mi cuenta
      </Button>
    );
  }
  const remove = async () => {
    await call(api.DELETE('/users/me'));
    signedOut();
  };
  return (
    <section aria-labelledby="eliminar" className={CARD}>
      <h2 id="eliminar" className="text-xl font-bold">
        ¿Eliminar tu cuenta?
      </h2>
      <p role="status">Borraremos tu correo, tu alias y tus sesiones. No se puede deshacer.</p>
      <ErrorMessage>{error}</ErrorMessage>
      <Button tone="danger" disabled={pending} onClick={() => void run(remove)}>
        Sí, eliminar mi cuenta
      </Button>
      <Button tone="secondary" disabled={pending} onClick={() => setConfirming(false)}>
        No, conservarla
      </Button>
    </section>
  );
}
