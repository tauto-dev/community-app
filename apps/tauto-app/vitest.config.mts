import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mirrors the `@/*` path alias in tsconfig.json.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    // next-view-transitions imports `next/link` without the `.js` extension;
    // Node's ESM resolver rejects that when vitest leaves the package external.
    server: { deps: { inline: ['next-view-transitions'] } },
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // jsdom UI tests (real canvas, userEvent flows) take 3-5s under coverage on a
    // quiet machine and more under CI load; the 5s default makes them flake.
    testTimeout: 20_000,
    hookTimeout: 60_000,
    // Placeholder values for the schema src/config/env.ts validates at import
    // time. Without them any module that transitively imports the config
    // throws before a single assertion runs. Not secrets — they point nowhere.
    env: {
      ROOT_API_URL: 'http://localhost:5000',
      TENANT_API_URL: 'http://localhost:5001',
      JWT_COOKIE_ENC_KEY: 'dGF1dG8tY2ktcGxhY2Vob2xkZXIta2V5LTMyYnl0ZXM=',
      NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
      INTERNAL_SHARED_SECRET: 'ci-placeholder-internal-secret',
    },
    reporters: process.env.CI ? ['default', 'junit'] : ['default'],
    outputFile: { junit: './junit.xml' },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      // Scoped to the layers that hold logic worth asserting on. Pulling in
      // every .tsx would report a large denominator of untested view code and
      // make the Codecov patch target meaningless.
      include: ['src/lib/**', 'src/server/**', 'src/hooks/**'],
      exclude: ['**/*.d.ts', '**/*.stories.tsx', '**/index.ts'],
    },
  },
});
