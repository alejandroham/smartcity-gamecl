import { POLICY_VERSION } from '@sc/validation/rules';
import type { ReactNode } from 'react';
import { Screen } from '../ui/ui';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
const LIST = 'list-disc space-y-1 pl-5';

/** Describe solo lo que la app hace hoy. Todo cambio de fondo exige subir POLICY_VERSION. */
export function PrivacyScreen() {
  return (
    <Screen title="Política de privacidad" back>
      <p className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-950">
        <strong>Borrador.</strong> Falta la revisión jurídica y definir el responsable legal y su contacto. Versión {POLICY_VERSION}.
      </p>
      <Section title="Qué guardamos">
        <ul className={LIST}>
          <li>Tu correo, cifrado, y una huella de él que no permite leerlo, para enviarte el código y reconocer tu cuenta.</li>
          <li>Tu alias, que es público.</li>
          <li>Tu declaración de mayoría de edad y la fecha y versión de la política que aceptaste.</li>
          <li>Cuándo creaste tu cuenta, cuándo iniciaste sesión y cuándo la usaste por última vez.</li>
        </ul>
      </Section>
      <Section title="Qué no guardamos">
        <ul className={LIST}>
          <li>Tu nombre, tu RUT, tu teléfono ni una contraseña: no los pedimos.</li>
          <li>Tu ubicación.</li>
          <li>
            Tu dirección IP. Para frenar abusos guardamos una huella que no la muestra, válida por un máximo de 24 horas.
          </li>
        </ul>
      </Section>
      <Section title="Para qué lo usamos">
        <p>Para que ingreses, proteger tu cuenta y evitar abusos. No vendemos tus datos ni mostramos publicidad.</p>
      </Section>
      <Section title="Quién puede verlo">
        <p>Las demás personas solo pueden ver tu alias y tu nivel. Nunca mostramos tu correo.</p>
      </Section>
      <Section title="Cuánto tiempo">
        <ul className={LIST}>
          <li>Tus datos se conservan mientras tengas cuenta.</li>
          <li>Tu sesión termina a los 7 días sin uso o a los 30 días en total.</li>
          <li>
            Los códigos de ingreso se pueden borrar a las 24 horas y el registro de cada sesión, a los 60 días de iniciada. Se eliminan en la
            primera limpieza posterior, que ocurre cuando alguien pide un código.
          </li>
        </ul>
      </Section>
      <Section title="Cookies">
        <p>Usamos una sola, necesaria para mantener tu sesión. No usamos cookies de seguimiento.</p>
      </Section>
      <Section title="Tus derechos">
        <p>
          Puedes cambiar tu alias y eliminar tu cuenta cuando quieras desde «Mi cuenta». Al eliminarla borramos tu correo, tu alias y
          tus sesiones; queda solo un registro interno sin esos datos.
        </p>
        <p>Para pedir acceso, corrección o una copia de tus datos habrá un contacto, que aún está por definir.</p>
      </Section>
      <Section title="Cambios">
        <p>Si esta política cambia, te pediremos aceptarla de nuevo.</p>
      </Section>
    </Screen>
  );
}
