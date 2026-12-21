/// <reference lib="webworker" />
// Service worker — port of the legacy sw.js (v2.15.0) to the React build.
// Same cache-name scheme, same network-first fetch semantics, same
// notificationclick behaviour. The precache file list comes from the build
// manifest that vite-plugin-pwa injects at the __WB_MANIFEST token below.
//
// Deliberately NO workbox routing here: the legacy worker answers every
// same-origin GET itself, and mixing workbox routes with a manual
// respondWith listener would call respondWith twice per event.

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

const VERSION = 'samskara-bilingual-v2.21.0';
const PREFIX = 'samskara-';

// install: precache the app shell + content data, then take over.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(self.__WB_MANIFEST.map((m) => m.url)))
      .then(() => self.skipWaiting()),
  );
});

// activate: drop every stale samskara-* cache, then claim the clients.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// fetch: same-origin GETs only — network first, runtime-cached copy on
// success, cache fallback offline; navigations fall back to index.html.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) {
    return;
  }
  e.respondWith(
    // navigations bypass the HTTP cache: hosts may hand out a fresh
    // max-age for index.html, and a stale shell means stale assets
    fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-store' } : {})
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() =>
        caches
          .match(e.request)
          .then(
            (r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()),
          ),
      ),
  );
});

// Push taps: close the notification and open (or focus) the app.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow('./index.html'));
});