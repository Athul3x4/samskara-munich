// QA parity capture: renders the frozen 55-entry matrix (route × theme ×
// language × viewport, plus drawer and pre-selected-interest states) against
// one origin and writes PNGs to the output dir.
//
// usage: node scripts/qa-capture.mjs <baseUrl> <outDir>
//
// Determinism (same rules as the original baseline harness):
//   prefers-reduced-motion: reduce, Math.random = 0.42, setInterval no-op,
//   service workers blocked, deviceScaleFactor 1, storage pre-seeded before
//   first paint via addInitScript.
// Guide entries hide the reorder controls (.guide-move) on BOTH origins so
// the diff proves parity of the shared UI; as-shipped guide shots are
// captured separately into <outDir>/shipped/ for the report.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [baseUrl, outDir] = process.argv.slice(2);
if (!baseUrl || !outDir) {
  console.error('usage: node scripts/qa-capture.mjs <baseUrl> <outDir>');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });
mkdirSync(join(outDir, 'shipped'), { recursive: true });

const ROUTES8 = ['home', 'guide', 'directory', 'join', 'events', 'club-book', 'contact', 'about'];

const READY = () =>
  !!(
    document.getElementById('homeTitle')?.textContent &&
    document.querySelectorAll('#guideContent details').length &&
    document.getElementById('results')?.children.length
  );

const IMGS_READY = () => {
  const im = [...document.images].every((i) => i.complete && i.naturalWidth > 0);
  // legacy (and the port) paint only the rotation window — the visible
  // .on span — synchronously; the rest load lazily on a timer we disable
  // for determinism, so only the visible span must be painted
  const sp = [...document.querySelectorAll('.homegal span')].every(
    (s) => !s.classList.contains('on') || s.style.backgroundImage,
  );
  return im && sp;
};

// the raw playwright package and the test runner resolve different browser
// revisions in this env; allow pinning a known-good executable
const browser = await chromium.launch(
  process.env.QA_EXECUTABLE_PATH ? { executablePath: process.env.QA_EXECUTABLE_PATH } : {},
);

async function capture(name, spec) {
  const {
    route = 'home',
    theme = 'light',
    lang = 'en',
    w = 375,
    h = 812,
    drawer = false,
    pref = false,
    hideMove = route === 'guide',
  } = spec;
  const ctx = await browser.newContext({
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    deviceScaleFactor: 1,
    viewport: { width: w, height: h },
  });
  await ctx.addInitScript(() => {
    Math.random = () => 0.42;
    window.setInterval = () => 0;
  });
  await ctx.addInitScript(
    ([t, l]) => {
      localStorage.setItem('samskara-theme', t);
      localStorage.setItem('samskara-language', l);
    },
    [theme, lang],
  );
  const page = await ctx.newPage();
  try {
    await page.goto(baseUrl + '/#' + route, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(READY, null, { timeout: 20000 });
    await page.waitForFunction(IMGS_READY, null, { timeout: 25000 });
    await page.evaluate(() => document.fonts.ready);
    if (hideMove) await page.addStyleTag({ content: '.guide-move{display:none!important}' });
    if (pref) {
      // pre-select two interests so the join page shows its selected state
      await page.locator('#interestChips .chip[data-int="club-book"]').click();
      await page.locator('#interestChips .chip[data-int="people"]').click();
    }
    if (drawer) {
      await page.locator('#menuBtn').click();
      await page.waitForTimeout(600);
    }
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(outDir, name + '.png') });
    return { name, ok: true };
  } catch (err) {
    console.error(`ERR ${name}: ${err.message}`);
    return { name, ok: false, error: String(err) };
  } finally {
    await ctx.close();
  }
}

// ---- the 55-entry matrix (names identical to the original baseline) ----
const jobs = [];
for (const route of ROUTES8)
  for (const theme of ['light', 'dark'])
    for (const lang of ['en', 'ml'])
      jobs.push([`b_${route}_${theme}_${lang}_375`, { route, theme, lang }]);
for (const [theme, lang] of [
  ['light', 'en'],
  ['light', 'ml'],
  ['dark', 'en'],
  ['dark', 'ml'],
])
  jobs.push([`b_home_${theme}_${lang}_375_drawer`, { route: 'home', theme, lang, drawer: true }]);
for (const route of ROUTES8)
  for (const theme of ['light', 'dark'])
    jobs.push([`b_${route}_${theme}_en_1280`, { route, theme, lang: 'en', w: 1280, h: 800 }]);
jobs.push(['b_join_pref_light_en_1280', { route: 'join', w: 1280, h: 800, pref: true }]);
jobs.push(['b_home_light_en_768', { route: 'home', w: 768, h: 1024 }]);
jobs.push(['b_directory_light_en_768', { route: 'directory', w: 768, h: 1024 }]);

if (jobs.length !== 55) {
  console.error(`matrix has ${jobs.length} entries, expected 55`);
  process.exit(1);
}

let failed = 0;
for (const [name, spec] of jobs) {
  const r = await capture(name, spec);
  if (!r.ok) failed++;
}

// as-shipped guide shots (reorder controls visible) — React origin only makes
// sense, but capturing both keeps the script origin-agnostic
await capture('shipped_guide_375', { route: 'guide', hideMove: false });
await capture('shipped_guide_1280', { route: 'guide', w: 1280, h: 800, hideMove: false });

await browser.close();
console.log(`${jobs.length - failed}/55 captured, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);