import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// All source code lives under src/ (root), static assets under public/.
const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, 'dist');

export default defineConfig({
  base: './',
  root: path.resolve(here, 'src'),
  publicDir: path.resolve(here, 'public'),
  resolve: {
    alias: { '@': path.resolve(here, 'src') },
  },
  build: {
    outDir,
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
  plugins: [
    react(),
    // PWA: injectManifest flavor over the legacy sw.js semantics — the app
    // registers ./sw.js itself (src/lib/sw.ts) and the worker keeps the
    // notificationclick handler. index.html already links public/manifest.json,
    // so no manifest is generated here.
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'pwa',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: false,
      devOptions: { enabled: false },
      injectManifest: {
        globDirectory: outDir,
        globPatterns: [
          'index.html',
          'manifest.json',
          'icon-192.png',
          'icon-512.png',
          'samskara-logo.png',
          'samskara_site_t_logo-100x100.png',
          'logo-mark.svg',
          'en.json',
          'ml.json',
          'guide.json',
          'directory.json',
          'categories.json',
          'events.json',
          'clubs-media.json',
          'assets/*.js',
          'assets/*.css',
          'assets/*.woff',
        ],
      },
    }),
  ],
});