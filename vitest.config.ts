import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths()],
  // Tests render components but never need fast refresh, so esbuild's own JSX
  // transform replaces the react plugin and one dependency disappears with it.
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        // Test support, not product code. Measuring it would pad the number.
        'src/**/test-factory.ts',
        // Type declarations and the seed module carry no branches to exercise;
        // counting them would let real logic hide behind a padded percentage.
        'src/domain/types.ts',
        'src/data/**',
        // The route shell is fonts, metadata, and one clock read. It is
        // verified by `next build` and by eye, not by a jsdom render.
        'src/app/**',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
        // The product argument lives in these two directories, so they carry a
        // higher floor than the app as a whole.
        'src/domain/**': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
        'src/lib/**': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
      },
    },
  },
});
