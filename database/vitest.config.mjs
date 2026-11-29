import { defineConfig } from 'vitest/config';

// Pruebas de integración: una sola conexión y un solo archivo a la vez, porque comparten la base.
export default defineConfig({
  test: { include: ['test/**/*.test.ts'], fileParallelism: false, testTimeout: 30_000, hookTimeout: 60_000 },
});
