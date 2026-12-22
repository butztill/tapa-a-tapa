import { defineConfig } from 'vitest/config';
import { courseAlias } from './vite.config.ts';

// Eigene, schlanke Konfiguration für die Tests (ohne PWA- und React-Plugins)
export default defineConfig({
  resolve: { alias: courseAlias },
  test: {
    include: ['tests/*.test.ts'],
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
  },
});
