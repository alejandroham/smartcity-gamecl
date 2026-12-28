import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Me } from './api/client';
import { App } from './App';

const LEVEL = { number: 1, name: 'Observador' as const, minXp: 0, nextLevelXp: 100 };
const registered: Me = { alias: 'vecina', level: LEVEL, xp: 0, role: 'citizen', needsOnboarding: false };
const newcomer: Me = { ...registered, alias: null, needsOnboarding: true };

type Reply = () => Response;
const json = (status: number, body: unknown, headers = {}): Reply => () => new Response(JSON.stringify(body), { status, headers });
const problem = (status: number, code: string, headers = {}) => json(status, { code }, { 'content-type': 'application/problem+json', ...headers });
const empty: Reply = () => new Response(null, { status: 204 });

let replies: Record<string, Reply>;
let calls: { route: string; body: unknown }[];

beforeEach(() => {
  calls = [];
  replies = { 'GET /health': json(200, { status: 'ok' }), 'GET /users/me': problem(401, 'AUTH_REQUIRED') };
  vi.stubGlobal('fetch', async (input: string | Request, init?: RequestInit) => {
    const request = new Request(typeof input === 'string' ? new URL(input, window.location.origin) : input, init);
    const route = `${request.method} ${new URL(request.url).pathname.replace('/api/v1', '')}`;
    const text = await request.text();
    calls.push({ route, body: text ? JSON.parse(text) : null });
    const reply = replies[route];
    if (!reply) throw new TypeError(`sin conexión: ${route}`);
    return reply();
  });
});
afterEach(() => vi.unstubAllGlobals());

function open(path: string) {
  window.history.replaceState(null, '', path);
  render(<App />);
  return userEvent.setup();
}
const title = (name: string) => screen.findByRole('heading', { level: 1, name });
const button = (name: string) => screen.getByRole('button', { name });

describe('inicio', () => {
  it('sin sesión ofrece ingresar', async () => {
    open('/');
    expect(await screen.findByRole('link', { name: 'Ingresar' })).toHaveAttribute('href', '/ingresar');
    expect(await screen.findByText('Servicio operativo')).toBeInTheDocument();
  });
  it('con sesión saluda por el alias', async () => {
    replies['GET /users/me'] = json(200, registered);
    open('/');
    expect(await screen.findByText('Hola, vecina')).toBeInTheDocument();
  });
  it('sin conexión explica el problema y permite reintentar', async () => {
    delete replies['GET /users/me'];
    const user = open('/');
    expect(await screen.findByText(/No pudimos conectar\. Revisa/)).toBeInTheDocument();
    replies['GET /users/me'] = json(200, registered);
    await user.click(button('Reintentar'));
    expect(await screen.findByText('Hola, vecina')).toBeInTheDocument();
  });
  it('una dirección desconocida lleva de vuelta al inicio', async () => {
    open('/no-existe');
    expect(await title('Página no encontrada')).toBeInTheDocument();
  });
});

describe('ingreso', () => {
  async function askCode() {
    const user = open('/ingresar');
    await title('Ingresar');
    await user.type(screen.getByLabelText('Correo'), 'persona@example.com');
    await user.click(button('Enviar código'));
    return user;
  }
  beforeEach(() => {
    replies['POST /auth/otp/request'] = json(202, { message: 'ok' });
  });

  it('pide el código, lo verifica y continúa al registro', async () => {
    replies['POST /auth/otp/verify'] = json(200, newcomer);
    const user = await askCode();
    await user.type(await screen.findByLabelText('Código de 6 dígitos'), '12a3456');
    await user.click(button('Ingresar'));
    expect(await title('Completa tu registro')).toHaveFocus();
    expect(calls.at(-1)).toEqual({ route: 'POST /auth/otp/verify', body: { email: 'persona@example.com', code: '123456' } });
  });

  it.each([
    [problem(429, 'RATE_LIMITED', { 'retry-after': '600' }), 'Demasiados intentos. Prueba de nuevo en 10 minutos.'],
    [problem(429, 'RATE_LIMITED', { 'retry-after': '30' }), 'Demasiados intentos. Prueba de nuevo en un minuto.'],
    [problem(429, 'RATE_LIMITED', { 'retry-after': '7200' }), 'Demasiados intentos. Prueba de nuevo en 2 h.'],
    [problem(503, 'EMAIL_CAPACITY_REACHED'), 'Hoy no podemos enviar más correos. Intenta mañana.'],
    [json(502, {}), 'Algo falló de nuestro lado. Intenta de nuevo en unos minutos.'],
  ])('si no se puede enviar el código, explica por qué (%#)', async (reply, message) => {
    replies['POST /auth/otp/request'] = reply;
    await askCode();
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText('Correo')).toHaveValue('persona@example.com');
  });

  it('permite pedir otro código o cambiar el correo', async () => {
    const user = await askCode();
    await user.click(await screen.findByRole('button', { name: 'Enviar otro código' }));
    expect(await screen.findByText('Enviamos un código nuevo. El anterior ya no sirve.')).toBeInTheDocument();
    await waitFor(() => expect(button('Usar otro correo')).toBeEnabled());
    await user.click(button('Usar otro correo'));
    expect(screen.getByLabelText('Correo')).toHaveValue('persona@example.com');
  });
});

describe('registro', () => {
  it('guarda el alias y el consentimiento', async () => {
    replies['GET /users/me'] = json(200, newcomer);
    replies['PATCH /users/me'] = json(200, { ...newcomer, alias: 'vecina' });
    replies['POST /users/me/consent'] = empty;
    const user = open('/');
    await title('Completa tu registro');
    await user.type(screen.getByLabelText('Alias'), 'vecina');
    for (const box of screen.getAllByRole('checkbox')) await user.click(box);
    replies['GET /users/me'] = json(200, registered);
    await user.click(button('Terminar registro'));
    expect(await screen.findByText('Hola, vecina')).toBeInTheDocument();
    expect(calls).toContainEqual({ route: 'POST /users/me/consent', body: { policyVersion: '2026-12-27', isAdult: true } });
  });
  it('avisa si el alias está ocupado', async () => {
    replies['GET /users/me'] = json(200, newcomer);
    replies['PATCH /users/me'] = problem(409, 'ALIAS_TAKEN');
    const user = open('/registro');
    await title('Completa tu registro');
    await user.type(screen.getByLabelText('Alias'), 'vecina');
    for (const box of screen.getAllByRole('checkbox')) await user.click(box);
    await user.click(button('Terminar registro'));
    expect(await screen.findByText('Ese alias ya está en uso. Prueba con otro.')).toBeInTheDocument();
  });
});

describe('cuenta', () => {
  beforeEach(() => {
    replies['GET /users/me'] = json(200, registered);
  });

  it('cambia el alias', async () => {
    replies['PATCH /users/me'] = json(200, { ...registered, alias: 'vecina2' });
    const user = open('/cuenta');
    await title('Mi cuenta');
    expect(button('Cambiar alias')).toBeDisabled();
    await user.type(screen.getByLabelText('Alias'), '2');
    await user.click(button('Cambiar alias'));
    expect(await screen.findByText('Alias actualizado.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'vecina2' })).toBeInTheDocument();
  });
  it('cierra la sesión', async () => {
    replies['POST /auth/logout'] = empty;
    const user = open('/cuenta');
    await title('Mi cuenta');
    await user.click(button('Cerrar sesión'));
    expect(await screen.findByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
  });
  it('solo elimina la cuenta después de confirmar', async () => {
    replies['DELETE /users/me'] = empty;
    const user = open('/cuenta');
    await title('Mi cuenta');
    await user.click(button('Eliminar mi cuenta'));
    await user.click(button('No, conservarla'));
    expect(calls.some((c) => c.route.startsWith('DELETE'))).toBe(false);
    await user.click(button('Eliminar mi cuenta'));
    await user.click(button('Sí, eliminar mi cuenta'));
    expect(await screen.findByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
  });
  it('si la sesión venció en el servidor, vuelve al inicio sin sesión', async () => {
    replies['PATCH /users/me'] = problem(401, 'AUTH_REQUIRED');
    const user = open('/cuenta');
    await title('Mi cuenta');
    await user.type(screen.getByLabelText('Alias'), '2');
    await user.click(button('Cambiar alias'));
    expect(await screen.findByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
  });
  it('quien no aceptó la política igual puede salir o eliminar su cuenta', async () => {
    replies['GET /users/me'] = json(200, newcomer);
    open('/cuenta');
    await title('Mi cuenta');
    expect(screen.getByRole('link', { name: 'Completar mi registro' })).toBeInTheDocument();
    expect(button('Eliminar mi cuenta')).toBeInTheDocument();
  });
});

it('la política se muestra como borrador y con su versión', async () => {
  open('/privacidad');
  expect(await title('Política de privacidad')).toBeInTheDocument();
  expect(screen.getByText(/Falta la revisión jurídica/)).toHaveTextContent('Versión 2026-12-27');
});
