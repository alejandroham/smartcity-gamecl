import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// SWC para que los decoradores de Nest emitan metadata en los tests.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    globalSetup: ['test/global-setup.mjs'],
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    coverage: { provider: 'v8', reporter: ['text', 'json'], include: ['src/**/*.ts'], exclude: ['src/main.ts', 'src/**/*.test.ts', 'src/**/*.test-support.ts'] },
  },
});
