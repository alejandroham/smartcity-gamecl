import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'smartcity-gamecl',
        short_name: 'smartcity',
        description: 'Reporta problemas urbanos de San Pedro de la Paz y ayuda a mejorar tu ciudad.',
        lang: 'es-CL',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f172a',
        theme_color: '#0f766e',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: {
        // La API y el portal de especificaciones nunca se sirven desde la caché del service worker.
        navigateFallbackDenylist: [/^\/api\//, /^\/docs\//],
        globIgnores: ['docs/**'],
      },
    }),
  ],
  server: {
    // En local, /api va a la API NestJS: mismo origen, igual que en Vercel (ADR-0001).
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:3000' },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/test-setup.ts', 'src/**/*.test.{ts,tsx}'],
    },
  },
});
