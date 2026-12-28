import { defineConfig } from 'vitest/config';

// Mutación: solo las pruebas unitarias de dominio y casos de uso, sin base de datos.
export default defineConfig({
  test: { include: ['src/**/domain/**/*.test.ts', 'src/**/application/**/*.test.ts'] },
});
