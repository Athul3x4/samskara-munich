// Content validator — checks referential integrity and i18n parity across the
// runtime JSON files in public/ before a release. Run: npm run validate
// Exits 1 on any failure; prints one line per check.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pub = join(here, '..', 'public');

const load = (name) => JSON.parse(readFileSync(join(pub, name), 'utf8'));

let failures = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ' — ' + detail : ''}`);
};

// Deep leaf-path parity between two JSON trees (key order irrelevant).
function leafPaths(value, prefix = '') {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.keys(value).flatMap((k) => leafPaths(value[k], prefix ? `${prefix}.${k}` : k));
  }
  return [prefix];
}

const en = load('en.json');
const ml = load('ml.json');
const enPaths = leafPaths(en).sort();
const mlPaths = leafPaths(ml).sort();
check(
  enPaths.length === mlPaths.length && enPaths.every((p, i) => p === mlPaths[i]),
  'en/ml key parity',
  enPaths.length === mlPaths.length ? `${enPaths.length} leaf paths` : `en=${enPaths.length} ml=${mlPaths.length}`,
);

const guide = load('guide.json');
const guideStates = Array.isArray(guide?.states) ? guide.states : [];
// A state is valid when it either carries sections, or is flagged soon and
// therefore carries none yet.
const stateOk = (s) => {
  const secs = guide.byState?.[s.id];
  const hasSections = Array.isArray(secs) && secs.length > 0;
  const shapeOk =
    hasSections &&
    secs.every(
      (sec) =>
        Array.isArray(sec) && typeof sec[0] === 'string' && typeof sec[1] === 'string' &&
        Array.isArray(sec[2]) && sec[2].length > 0 &&
        sec[2].every((pt) => Array.isArray(pt) && typeof pt[0] === 'string' && typeof pt[1] === 'string'),
    );
  const introOk =
    s.intro === undefined ||
    (typeof s.intro === 'object' &&
      typeof s.intro.en === 'string' &&
      typeof s.intro.ml === 'string');
  return s.soon ? introOk && !hasSections : introOk && shapeOk;
};
check(
  guideStates.length > 0 &&
    guideStates.every(
      (s) => s && typeof s.id === 'string' && typeof s.en === 'string' && typeof s.ml === 'string',
    ) &&
    guide.byState && typeof guide.byState === 'object' && !Array.isArray(guide.byState) &&
    guideStates.every(stateOk),
  'guide.json shape (states[] + byState{stateId: [en, ml, points[…]]})',
  `${guideStates.length} state(s): ${guideStates.map((s) => s.id).join(', ')}`,
);
check(
  guideStates.every(
    (s) => !s.soon || !Array.isArray(guide.byState[s.id]) || guide.byState[s.id].length === 0,
  ),
  'soon states carry no sections yet',
);

const cats = load('categories.json');
check(
  cats && typeof cats === 'object' && !Array.isArray(cats) &&
    Object.values(cats).every((v) => Array.isArray(v) && v.length === 4 && v.every((s) => typeof s === 'string')),
  'categories.json shape (key -> [en, ml, enDesc, mlDesc])',
  `${Object.keys(cats).length} categories`,
);

const dir = load('directory.json');
const catKeys = new Set(Object.keys(cats));
check(
  Array.isArray(dir) && dir.length > 0 &&
    dir.every((r) => r && typeof r.en === 'string' && typeof r.ml === 'string' && catKeys.has(r.cat)),
  'directory.json entries reference known categories',
  `${dir.length} entries`,
);
const perCat = {};
for (const r of dir) perCat[r.cat] = (perCat[r.cat] || 0) + 1;
console.log('      categories in use:', Object.entries(perCat).map(([k, n]) => `${k}:${n}`).join(' '));

const events = load('events.json');
check(
  Array.isArray(events) &&
    events.every((e) =>
      e && typeof e.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.start) &&
      e.title && typeof e.title.en === 'string' && typeof e.title.ml === 'string' &&
      (e.place === undefined ||
        (e.place && typeof e.place.en === 'string' && typeof e.place.ml === 'string')),
    ),
  'events.json shape (id, ISO start, bilingual title/place)',
  `${events.length} events`,
);

const clubMedia = load('clubs-media.json');
check(
  clubMedia && typeof clubMedia === 'object' && !Array.isArray(clubMedia) &&
    Object.entries(clubMedia).every(([, v]) => v && typeof v.url === 'string' && Array.isArray(v.images) && v.images.every((u) => typeof u === 'string')),
  'clubs-media.json shape (url + images[])',
  `${Object.keys(clubMedia).length} clubs`,
);

// The join form's mailto fallback maps club-* ids through en.pages[k][0],
// so every club id in clubs-media must exist there.
check(
  Object.keys(clubMedia).every((k) => Array.isArray(en.pages?.[k]) && typeof en.pages[k][0] === 'string'),
  'every club id resolvable in en.pages (mailto fallback)',
);

const manifest = load('manifest.json');
check(
  manifest && typeof manifest.name === 'string' && Array.isArray(manifest.icons) && manifest.icons.length > 0,
  'manifest.json (name + icons)',
);

console.log(failures === 0 ? '\nAll content checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);