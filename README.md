# Samskara Germany e.V. — community PWA

Bilingual (English / Malayalam) community companion for Samskara Germany e.V.,
Munich: a newcomer guide, a service directory, events, club pages and a join
form. Hash-routed single-page app with an offline-first service worker,
installable as a PWA.

## Stack

- Vite + React + TypeScript — all source under `src/` (Vite `root: src/`)
- Hash URLs (`#home`, `#guide`, `#directory`, `#join`, `#events`, `#club-*`,
  `#about`, `#contact`, `#login`) — deep links resolve client-side, so any
  static host works without rewrites
- One global stylesheet, `src/styles/app.css`; class names are stable
- i18n: `public/en.json` + `public/ml.json` fetched at runtime, behind the
  `useT()` hook in `src/state/app.tsx`
- Firebase (Firestore) for the join form via lazy `import()`, with a mailto
  fallback to samskara.germany@gmail.com when no config is present
  (`src/config/firebase.ts`, `src/lib/join.ts`)
- PWA: `vite-plugin-pwa` in `injectManifest` mode around the service worker in
  `src/pwa/sw.ts` (network-first same-origin GET, cache fallback,
  `notificationclick` handler)

## Features

- **Movable Guide sections**: up/down arrows in each section head (touch) plus
  drag-and-drop of the jump chips (desktop). The order persists per device in
  `localStorage` and can be reset. Section ids stay keyed to the `guide.json`
  index, so anchors and chip jumps keep working at any order.
- **Glassy timeline**: guide sections and directory categories sit on an
  animated spine with glowing dot nodes; the cards are frosted glass with a
  sheen sweep on hover and a staggered entrance (all of it disabled under
  `prefers-reduced-motion`). Guide and directory cards collapse, and the open
  one's dot carries the selected glow.
- **Chip pager**: chip rows hide their scrollbar and scroll natively on
  touch/trackpad; floating ‹ › buttons sit over the row edges and appear only
  while the row can scroll that way (`src/components/ChipPager.tsx`).
- Light/dark theme and EN/ML language toggles, persisted per device.
- Photo galleries with cross-fade and a full-screen lightbox; events
  calendar with year/month filters, list + month-grid views, a complete-year
  map and per-event registration (Firestore when configured, mailto
  otherwise).
- Per-club pages with photos and contact links.
- Join form with client-side validation: submits to Firestore when a Firebase
  config is present, otherwise opens a pre-filled mailto draft.
- Offline support: the service worker precaches the app shell and caches the
  runtime JSON network-first, so the directory and guide stay readable
  without a connection.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server (port 5174 if 5173 is taken) |
| `npm run build` | `tsc` gate + production build into `dist/` (+ `dist/sw.js`) |
| `npm run preview` | serve `dist/` locally (port 4173) |
| `npm run validate` | content validator: i18n parity + cross-file referential integrity |
| `npm test` | Vitest unit tests (jsdom) |
| `npx playwright test` | e2e smoke suite against the production preview |

Before releasing, run all four gates: `npm run validate`, `npm test`,
`npx playwright test`, `npm run build`.

## Deploy

The build output is a static `dist/` (relative asset URLs, `base: './'`), so
any static host works. Hash routing means deep links never hit the server.

### GitHub Pages

`.github/workflows/deploy.yml` builds `dist/` on every push to `main` — i.e.
when changes are merged into the default branch — and publishes it as a Pages
artifact; `dist/` itself stays gitignored. Feature-branch pushes never trigger
the workflow. One-time setting: repo → Settings → Pages → Build and
deployment → Source = "GitHub Actions". No rewrites required.

Manual alternative: `npm run build`, then publish `dist/` to a served branch
(e.g. `npx gh-pages -d dist`).

### Firebase Hosting

Firebase Hosting is Google's static site host (CDN + automatic HTTPS;
`firebase deploy --only hosting` uploads `dist/`). Config lives in
`firebase.json`:

- `public: dist`
- `index.html`, `sw.js`, `manifest.json`: `no-cache` (the app must see new
  builds immediately; the service worker version string changes per release)
- `assets/**` (content-hashed filenames): immutable, 1 year
- `*.json` (runtime-fetched data): 5 minutes
- no rewrites — hash routing needs none

Steps (free Spark tier is enough):

1. `npm i -g firebase-tools && firebase login`
2. `firebase use --add` (creates/selects the project)
3. `npm run build && firebase deploy --only hosting`

The Firestore join path stays off until a config is added: paste the project
config object from the Firebase console (Project settings → Web app) into
`src/config/firebase.ts`, replacing the `null` export. Without it the form
uses the mailto fallback. Firestore rules in `firestore.rules` restrict writes
to the `joinRequests` collection.

## Repository layout

```
src/
  components/   shell + shared UI (header, drawer, gallery, lightbox, …)
  config/       firebase.ts (null = mailto mode)
  lib/          pure helpers (format, join, guideOrder, hoverScroll, hash)
  pages/        Home, Guide, Directory, Join, Extra (events/clubs/about/…)
  state/        app context: language, theme, data loading
  pwa/sw.ts     service worker source (injectManifest)
  styles/       app.css
public/         runtime JSON data, manifest, icons, fonts license
scripts/        validate-content.mjs, qa-capture.mjs, qa-diff.py
tests/          Vitest unit tests
e2e/            Playwright smoke suite
```

## Notes for maintainers

- Content lives in `public/*.json`; edit those, not code. `npm run validate`
  checks EN/ML parity and referential integrity (directory categories, club
  ids resolvable for the mailto fallback, event dates).
- The service worker version string lives in `src/pwa/sw.ts`
  (`samskara-bilingual-v2.16.0`); bump it with every release so clients evict
  stale caches.
- Element ids (`#themeBtn`, `#guideChips`, `#sec-*`, …) are stable hooks used
  by CSS media queries and the test suite — keep them when refactoring.
- The reorder helpers are pure functions in `src/lib/guideOrder.ts` with unit
  tests; extend them there rather than inside the Guide page.