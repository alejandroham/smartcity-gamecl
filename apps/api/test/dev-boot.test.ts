// Arranca la API con el mismo comando de `pnpm dev` (sin watch) y espera /health.
// Protege contra cargadores que no emiten metadata de decoradores (con tsx, Nest no puede inyectar dependencias).
import { spawn, type ChildProcess } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { testEnvSource } from './env';

const API_DIR = join(__dirname, '..');

function devCommand(): string[] {
  const { scripts } = JSON.parse(readFileSync(join(API_DIR, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
  if (!scripts.dev) throw new Error('Falta el script dev en apps/api/package.json');
  return scripts.dev.split(/\s+/).filter((part) => !part.startsWith('--watch'));
}

function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });
}

async function waitForHealth(port: number, child: ChildProcess, timeoutMs = 20_000): Promise<number> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      return (await fetch(`http://127.0.0.1:${port}/api/v1/health`)).status;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error(`La API no respondió (código de salida ${child.exitCode})`);
}

describe('pnpm dev', () => {
  let child: ChildProcess | undefined;
  afterEach(() => {
    child?.kill();
  });

  it('arranca la API y responde /health', async () => {
    const port = await freePort();
    const [command, ...args] = devCommand();
    child = spawn(command!, args, { cwd: API_DIR, env: { ...process.env, ...testEnvSource(), PORT: String(port), NODE_ENV: 'development' }, stdio: 'ignore' });
    expect(await waitForHealth(port, child)).toBe(200);
  }, 30_000);
});
