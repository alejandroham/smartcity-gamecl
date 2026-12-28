// @ts-expect-error: módulo JavaScript sin tipos, compartido con las pruebas de la API.
import { createTestDatabase } from '../../api/test/global-setup.mjs';
import { adminUrl, DATABASE } from './environment';

export default async function setup(): Promise<void> {
  await createTestDatabase(adminUrl(), DATABASE);
}
