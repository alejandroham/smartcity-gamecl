import { beforeEach, describe, expect, it } from 'vitest';
import { CURRENT_POLICY_VERSION } from '../domain/profile';
import { FakeAccounts, NOW } from './fakes.test-support';
import { ManageAccountUseCase } from './manage-account.use-case';

let accounts: FakeAccounts;
let account: ManageAccountUseCase;
beforeEach(() => {
  accounts = new FakeAccounts();
  account = new ManageAccountUseCase(accounts, () => NOW);
});

describe('cuenta', () => {
  it('una cuenta nueva parte en nivel 1 y con el registro pendiente', async () => {
    expect(await account.getMe('u1')).toEqual({
      alias: null, xp: 0, role: 'citizen', needsOnboarding: true,
      level: { number: 1, name: 'Observador', minXp: 0, nextLevelXp: 100 },
    });
  });
  it('sin perfil (cuenta recién borrada) pide iniciar sesión', async () => {
    accounts.profile = null;
    await expect(account.getMe('u1')).rejects.toMatchObject({ code: 'AUTH_REQUIRED' });
  });
  it('cambia el alias y devuelve el perfil actualizado', async () => {
    expect(await account.changeAlias('u1', 'vecina')).toMatchObject({ alias: 'vecina' });
  });
  it('un alias en uso se rechaza', async () => {
    await expect(account.changeAlias('u1', 'ocupado')).rejects.toMatchObject({ code: 'ALIAS_TAKEN' });
  });
  it('guarda el consentimiento de la versión vigente', async () => {
    await account.giveConsent('u1', CURRENT_POLICY_VERSION);
    expect(accounts.consent).toEqual({ policyVersion: CURRENT_POLICY_VERSION, now: NOW });
  });
  it('no acepta una versión antigua de la política', async () => {
    await expect(account.giveConsent('u1', '2020-01-01')).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
      errors: [{ field: 'policyVersion', message: 'No es la versión vigente de la política' }],
    });
    expect(accounts.consent).toBeNull();
  });
  it('borra la cuenta', async () => {
    await account.deleteAccount('u1');
    expect(accounts.deleted).toEqual({ userId: 'u1', now: NOW });
  });
});
