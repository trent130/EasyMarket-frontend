import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['**/*.{test,spec}.{ts,tsx}'],
    exclude: [...configDefaults.exclude, '**/.next/**', '**/worktrees/**'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      // The logic layer that the audit flagged as unprotected. Pages and
      // presentational components are excluded so the number tracks the code
      // tests are expected to cover, not JSX churn.
      include: [
        'app/services/api-client.ts',
        'app/services/api/**/*.ts',
        'app/utils/**/*.ts',
        'app/contexts/**/*.tsx',
        'app/components/RouteGuard.tsx',
        'app/components/RoleGuard.tsx',
        'lib/**/*.ts',
      ],
      exclude: ['**/*.test.*', '**/__tests__/**'],
      // Measured baseline of the current suite; raise as tests are added.
      thresholds: {
        statements: 34,
        branches: 51,
        functions: 27,
        lines: 34,
      },
    },
  },
});
