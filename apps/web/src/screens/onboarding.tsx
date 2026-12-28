import { POLICY_VERSION } from '@sc/validation/rules';
import { type FormEvent, useState } from 'react';
import { Link } from 'wouter';
import { api, call, type Me } from '../api/client';
import { useSession } from '../session/session';
import { useAction } from '../session/use-action';
import { AliasField } from '../ui/alias-field';
import { Button, ButtonLink, Checkbox, ErrorMessage, Screen } from '../ui/ui';

/** Alias, mayoría de edad y consentimiento (HU-105 y HU-106). Repetir el envío no causa problemas. */
export function OnboardingScreen({ me }: { me: Me }) {
  const { signedIn } = useSession();
  const { run, pending, error } = useAction();
  const [alias, setAlias] = useState(me.alias ?? '');

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await call(api.PATCH('/users/me', { body: { alias } }));
      await call(api.POST('/users/me/consent', { body: { policyVersion: POLICY_VERSION, isAdult: true } }));
      signedIn(await call(api.GET('/users/me')));
    });
  }
  return (
    <Screen title="Completa tu registro">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <p>Tu alias es lo único que verán las demás personas.</p>
        <AliasField value={alias} onChange={setAlias} />
        <Checkbox required>Declaro que tengo 18 años o más.</Checkbox>
        <Checkbox required>Leí y acepto la política de privacidad.</Checkbox>
        <Link href="/privacidad" className="inline-flex min-h-11 items-center font-semibold text-teal-800 underline">
          Leer la política de privacidad
        </Link>
        <ErrorMessage>{error}</ErrorMessage>
        <Button type="submit" disabled={pending}>
          {pending ? 'Guardando…' : 'Terminar registro'}
        </Button>
        <ButtonLink href="/cuenta" tone="secondary">
          No acepto: salir o eliminar mi cuenta
        </ButtonLink>
      </form>
    </Screen>
  );
}
