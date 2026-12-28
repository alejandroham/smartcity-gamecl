import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { api, call } from '../api/client';
import { useSession } from '../session/session';
import { useAction } from '../session/use-action';
import { Button, ErrorMessage, Screen, TextField } from '../ui/ui';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  return (
    <Screen title="Ingresar" back>
      {codeSent ? (
        <CodeForm email={email} onChangeEmail={() => setCodeSent(false)} />
      ) : (
        <EmailForm email={email} onEmail={setEmail} onSent={() => setCodeSent(true)} />
      )}
    </Screen>
  );
}

const requestCode = (email: string) => call(api.POST('/auth/otp/request', { body: { email: email.trim() } }));

function EmailForm({ email, onEmail, onSent }: { email: string; onEmail: (email: string) => void; onSent: () => void }) {
  const { run, pending, error } = useAction();
  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await requestCode(email);
      onSent();
    });
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p>Te enviaremos un código de 6 dígitos. No necesitas contraseña.</p>
      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        maxLength={254}
        required
        value={email}
        onChange={(event) => onEmail(event.target.value)}
      />
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" disabled={pending}>
        {pending ? 'Enviando…' : 'Enviar código'}
      </Button>
      <p className="text-sm text-slate-700">
        Guardamos tu correo cifrado solo para reconocer tu cuenta. Nadie más lo ve.{' '}
        <Link href="/privacidad" className="font-semibold text-teal-800 underline">
          Cómo cuidamos tus datos
        </Link>
      </p>
    </form>
  );
}

function CodeForm({ email, onChangeEmail }: { email: string; onChangeEmail: () => void }) {
  const { signedIn } = useSession();
  const { run, pending, error } = useAction();
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState(`Si el correo es válido, enviamos un código a ${email.trim()}. Vence en 5 minutos.`);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(async () => signedIn(await call(api.POST('/auth/otp/verify', { body: { email: email.trim(), code } }))));
  }
  function resend() {
    void run(async () => {
      await requestCode(email);
      setCode('');
      setNotice('Enviamos un código nuevo. El anterior ya no sirve.');
      input.current?.focus();
    });
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p role="status" className="break-words">
        {notice}
      </p>
      <TextField
        ref={input}
        label="Código de 6 dígitos"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        title="Son 6 números"
        maxLength={6}
        required
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
      />
      <ErrorMessage>{error}</ErrorMessage>
      <Button type="submit" disabled={pending}>
        Ingresar
      </Button>
      <Button tone="secondary" disabled={pending} onClick={resend}>
        Enviar otro código
      </Button>
      <Button tone="secondary" disabled={pending} onClick={onChangeEmail}>
        Usar otro correo
      </Button>
    </form>
  );
}
