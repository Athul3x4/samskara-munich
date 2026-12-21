// Service-worker registration, ported from the legacy index.html:
// register './sw.js' and tolerate failure (dev server, unsupported browsers).
// The promise is awaited by the notification test button.

export const swReady: Promise<ServiceWorkerRegistration | null> =
  typeof navigator !== 'undefined' && 'serviceWorker' in navigator
    ? navigator.serviceWorker.register('./sw.js').catch(() => null)
    : Promise.resolve(null);