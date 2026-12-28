import { type ComponentProps, type ReactNode, useEffect, useId, useRef } from 'react';
import { Link } from 'wouter';

const FOCUS = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal-900';
const BUTTON = `inline-flex min-h-12 w-full items-center justify-center rounded-lg px-4 font-semibold disabled:opacity-60 ${FOCUS}`;
const TONES = {
  primary: 'bg-teal-700 text-white',
  secondary: 'border border-slate-400 bg-white text-slate-900',
  danger: 'bg-red-700 text-white',
};
type Tone = keyof typeof TONES;

/** Marco de cada pantalla. Al abrirla, el foco va al título para que un lector de pantalla la anuncie. */
export function Screen({ title, back, children }: { title: string; back?: boolean; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} · smartcity-gamecl`;
    heading.current?.focus();
  }, [title]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 bg-slate-50 px-4 py-8 text-slate-900">
      {back && (
        <Link href="/" className={`inline-flex min-h-11 items-center self-start font-semibold text-teal-800 underline ${FOCUS}`}>
          Volver al inicio
        </Link>
      )}
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold outline-none">
        {title}
      </h1>
      {children}
    </main>
  );
}

export function Button({ tone = 'primary', type = 'button', ...props }: ComponentProps<'button'> & { tone?: Tone }) {
  return <button type={type} className={`${BUTTON} ${TONES[tone]}`} {...props} />;
}

export function ButtonLink({ href, tone = 'primary', children }: { href: string; tone?: Tone; children: ReactNode }) {
  return (
    <Link href={href} className={`${BUTTON} ${TONES[tone]}`}>
      {children}
    </Link>
  );
}

export function TextField({ label, hint, ...input }: ComponentProps<'input'> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-slate-700">
          {hint}
        </p>
      )}
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`min-h-12 rounded-lg border border-slate-500 bg-white px-3 text-lg ${FOCUS}`}
        {...input}
      />
    </div>
  );
}

export function Checkbox({ children, ...input }: ComponentProps<'input'>) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-start gap-3">
      <input id={id} type="checkbox" className={`mt-0.5 size-6 shrink-0 accent-teal-700 ${FOCUS}`} {...input} />
      <label htmlFor={id} className="pt-0.5">
        {children}
      </label>
    </div>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <div role="alert">
      {children && <p className="rounded-lg border border-red-300 bg-red-50 p-3 text-red-900">{children}</p>}
    </div>
  );
}
