// HU-101 a HU-108 desde el teléfono: navegador → API → PostgreSQL.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import postgres from 'postgres';
import { API_LOG, databaseUrl } from './environment';

const EMAIL = 'persona@example.com';
let sql: postgres.Sql;
test.beforeAll(() => {
  sql = postgres(databaseUrl(), { max: 1, onnotice: () => {} });
});
test.afterAll(() => sql.end());
test.beforeEach(async () => {
  await sql`TRUNCATE users, private_user_data, public_profiles, otp_codes, sessions, rate_limit_buckets`;
});

const heading = (page: Page, name: string) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
const codes = () => [...readFileSync(API_LOG, 'utf8').matchAll(/Código para \S+: (\d{6})/g)].map((m) => m[1]!);

async function checkScreen(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pantallas/${name}.png`, fullPage: true });
}

/** Pide un código y lo lee de la consola de la API. */
async function requestCode(page: Page, button = 'Enviar código'): Promise<string> {
  const before = codes().length;
  await page.getByRole('button', { name: button }).click();
  await expect.poll(() => codes().length).toBe(before + 1);
  return codes().at(-1)!;
}

async function signIn(page: Page) {
  await page.goto('/ingresar');
  await page.getByLabel('Correo').fill(EMAIL);
  const code = await requestCode(page);
  await page.getByLabel('Código de 6 dígitos').fill(code);
  await page.getByRole('button', { name: 'Ingresar' }).click();
}

async function register(page: Page, alias: string) {
  await signIn(page);
  await heading(page, 'Completa tu registro');
  await page.getByLabel('Alias').fill(alias);
  await page.getByLabel('Declaro que tengo 18 años o más.').check();
  await page.getByLabel('Leí y acepto la política de privacidad.').check();
  await page.getByRole('button', { name: 'Terminar registro' }).click();
  await expect(page.getByText(`Hola, ${alias}`)).toBeVisible();
}

test('una persona nueva ingresa, se registra, cierra sesión y vuelve', async ({ page }) => {
  await page.goto('/');
  await heading(page, 'smartcity-gamecl');
  await checkScreen(page, '1-inicio');

  await page.getByRole('link', { name: 'Ingresar' }).click();
  await heading(page, 'Ingresar');
  await checkScreen(page, '2-correo');
  await page.getByLabel('Correo').fill(EMAIL);
  const code = await requestCode(page);
  await expect(page.getByLabel('Código de 6 dígitos')).toBeFocused();
  await checkScreen(page, '3-codigo');
  await page.getByLabel('Código de 6 dígitos').fill(code);
  await page.getByRole('button', { name: 'Ingresar' }).click();

  await heading(page, 'Completa tu registro');
  await checkScreen(page, '4-registro');
  await page.getByLabel('Alias').fill('vecina_1');
  await page.getByRole('button', { name: 'Terminar registro' }).click();
  await heading(page, 'Completa tu registro'); // Sin aceptar no avanza.
  await page.getByLabel('Declaro que tengo 18 años o más.').check();
  await page.getByLabel('Leí y acepto la política de privacidad.').check();
  await page.getByRole('button', { name: 'Terminar registro' }).click();
  await expect(page.getByText('Hola, vecina_1')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Hola, vecina_1')).toBeVisible();
  expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length])).toEqual(['', 0, 0]);

  await page.getByRole('link', { name: 'Mi cuenta' }).click();
  await heading(page, 'Mi cuenta');
  await checkScreen(page, '5-cuenta');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();

  await signIn(page);
  await expect(page.getByText('Hola, vecina_1')).toBeVisible();
});

test('con el código equivocado se entiende qué hacer', async ({ page }) => {
  await page.goto('/ingresar');
  await page.getByLabel('Correo').fill(EMAIL);
  const code = await requestCode(page);
  const wrong = code === '000000' ? '111111' : '000000';
  await page.getByLabel('Código de 6 dígitos').fill(wrong);
  const enter = page.getByRole('button', { name: 'Ingresar' });
  await enter.click();
  await expect(page.getByRole('alert')).toHaveText('El código es incorrecto o ya venció.');
  await checkScreen(page, '6-codigo-incorrecto');
  for (let i = 0; i < 4; i++) {
    await expect(enter).toBeEnabled();
    const answered = page.waitForResponse('**/auth/otp/verify');
    await enter.click();
    await answered;
  }
  await expect(page.getByRole('alert')).toHaveText('Demasiados intentos con este código. Pide uno nuevo.');
  await page.getByLabel('Código de 6 dígitos').fill(await requestCode(page, 'Enviar otro código'));
  await enter.click();
  await heading(page, 'Completa tu registro');
});

test('eliminar la cuenta pide confirmación y borra los datos', async ({ page }) => {
  await register(page, 'vecino_2');
  await page.goto('/cuenta');
  await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click();
  await checkScreen(page, '7-eliminar');
  await page.getByRole('button', { name: 'Sí, eliminar mi cuenta' }).click();
  await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();
  expect(await sql`SELECT 1 FROM private_user_data`).toHaveLength(0);
});

test('la política se puede leer sin ingresar', async ({ page }) => {
  await page.goto('/privacidad');
  await heading(page, 'Política de privacidad');
  await checkScreen(page, '8-politica');
});
