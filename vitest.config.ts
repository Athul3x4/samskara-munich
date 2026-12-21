import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Unit-test config, separate from vite.config.ts so the PWA plugin and the
// build's root=src setting stay out of the test run.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});