import { randomBytes } from 'node:crypto';
import { defineConfig } from '@playwright/test';
import { API_LOG, API_PORT, databaseUrl, WEB_ORIGIN, WEB_PORT } from './e2e/environment';

const key = () => randomBytes(32).toString('base64');

// Levanta la API y la web reales contra una base desechable, en un teléfono de 360 × 800.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  globalSetup: './e2e/global-setup.ts',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: WEB_ORIGIN,
    viewport: { width: 360, height: 800 },
    locale: 'es-CL',
    hasTouch: true,
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: `node -r @swc-node/register src/main.ts > "${API_LOG}" 2>&1`,
      cwd: '../api',
      url: `http://localhost:${API_PORT}/api/v1/health`,
      env: {
        NODE_ENV: 'development',
        PORT: String(API_PORT),
        APP_ORIGIN: WEB_ORIGIN,
        DATABASE_URL: databaseUrl('app_api'),
        SESSION_SECRET: key(),
        OTP_HMAC_SECRET: key(),
        PII_ENCRYPTION_KEY: key(),
        PII_HMAC_KEY: key(),
        RATE_LIMIT_HMAC_KEY: key(),
      },
    },
    {
      command: `vite --port ${WEB_PORT} --strictPort`,
      url: WEB_ORIGIN,
      env: { API_URL: `http://localhost:${API_PORT}` },
    },
  ],
});
