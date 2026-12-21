import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest runs without globals, so RTL's auto-cleanup never runs; without
// this, rendered documents accumulate across tests in the same file.
afterEach(() => {
  cleanup();
});