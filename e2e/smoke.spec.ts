// Smoke suite for the production build: routing, shell controls, guide,
// directory filtering and join-form validation. Run: npx playwright test
import { expect, test } from '@playwright/test';

test('home renders the hero heading', async ({ page }) => {
  await page.goto('/#home');
  await expect(page.locator('#homeTitle')).toContainText('Your community for life in Germany');
});

test('every hash route shows its section', async ({ page }) => {
  const routes: Array<[string, string]> = [
    ['#home', '#home'],
    ['#guide', '#guide'],
    ['#directory', '#directory'],
    ['#join', '#join'],
    ['#events', '#extra'],
  ];
  for (const [hash, section] of routes) {
    await page.goto('/' + hash);
    await expect(page.locator(section)).toBeVisible();
  }
});

test('theme toggle flips data-theme on <html>', async ({ page }) => {
  await page.goto('/#home');
  // light theme = attribute absent (legacy CSS only styles [data-theme="dark"])
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
  await page.locator('#themeBtn').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#themeBtn').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
});

test('language toggle switches the UI language', async ({ page }) => {
  await page.goto('/#home');
  const before = await page.locator('#tagline').textContent();
  await page.locator('#langGroup button[data-lang="ml"]').click();
  const after = await page.locator('#tagline').textContent();
  expect(after).not.toBe(before);
});

test('guide chips jump to their section', async ({ page }) => {
  await page.goto('/#guide');
  const chips = page.locator('#guideChips .chip');
  await expect(chips).toHaveCount(9);
  await chips.nth(4).click();
  await expect(page.locator('#sec-4')).toHaveJSProperty('open', true);
});

test('directory category chips open that category', async ({ page }) => {
  await page.goto('/#directory');
  // rows render only after the runtime JSON fetch resolves
  await expect(page.locator('#results .row').first()).toBeVisible();
  const nodes = page.locator('#results .tl-node');
  const cards = page.locator('#results details.card');
  await expect(nodes).toHaveCount(await cards.count());
  // clicking a chip keeps the full timeline: it opens and scrolls to the card
  await page.locator('#catChips .chip').nth(2).click(); // .first() is "All", .nth(1) family
  await expect(page.locator('#dircat-health')).toHaveAttribute('open', '');
  // the "All" chip has no node, so the health node sits one slot earlier
  await expect(
    page.locator('#results .tl-node[aria-controls="dircat-health"]'),
  ).toHaveClass(/\bon\b/);
  await expect
    .poll(async () => (await page.locator('#dircat-health').boundingBox())?.y ?? 9999)
    .toBeLessThan(400);
  // "All" re-opens every category
  await page.locator('#catChips .chip').first().click();
  expect(await page.locator('#results details[open]').count()).toBe(await cards.count());
});

test('directory categories collapse on a glowing timeline', async ({ page }) => {
  await page.goto('/#directory');
  const nodes = page.locator('#results .tl-node');
  const cards = page.locator('#results details.card');
  await expect(nodes.first()).toBeVisible();
  await expect(nodes).toHaveCount(await cards.count());
  // the first category starts open with the selected glow
  await expect(nodes.first()).toHaveClass(/\bon\b/);
  // collapsing it moves the glow away; opening another moves it there
  await cards.first().locator('summary').click();
  await expect(nodes.first()).not.toHaveClass(/\bon\b/);
  await cards.nth(1).locator('summary').click();
  await expect(cards.nth(1)).toHaveAttribute('open', '');
  await expect(nodes.nth(1)).toHaveClass(/\bon\b/);
  // clicking the dot collapses it, clicking again expands
  const dot = page.locator('#results .tl-item').nth(1).locator('.tl-node');
  await dot.click();
  await expect(cards.nth(1)).not.toHaveAttribute('open', '');
  await dot.click();
  await expect(cards.nth(1)).toHaveAttribute('open', '');
});

test('empty join form is rejected with an inline error', async ({ page }) => {
  await page.goto('/#join');
  await page.locator('#jSubmit').click();
  await expect(page.locator('#formErr')).toBeVisible();
});

test('guide is state-scoped with a Bavaria selector', async ({ page }) => {
  await page.goto('/#guide');
  // only states with content get a chip; the rest share one "coming soon" chip
  const selector = page.locator('.staterow button.chip');
  await expect(selector).toHaveCount(1);
  await expect(selector.first()).toHaveText('Bavaria');
  await expect(selector.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.staterow .chip.soon')).toHaveText('15 more states coming soon');
  await expect(page.locator('#guideChips .chip')).toHaveCount(9);
});

test('guide chips and section heads glow on hover', async ({ page }) => {
  await page.goto('/#guide');
  await page.waitForSelector('#guideChips .chip');
  const chip = page.locator('#guideChips .chip').first();
  const before = await chip.evaluate((el) => getComputedStyle(el).boxShadow);
  await chip.hover();
  const after = await chip.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(before).toBe('none');
  expect(after).toMatch(/rgb/);
});

test('malayalam header keeps the full wordmark clear of the tabs', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('#langGroup button[data-lang="ml"]').click();
  const r = await page.evaluate(() => {
    const ev = document.querySelector('.wm-ev')!.getBoundingClientRect();
    const chip = document.querySelector('.tabs a')!.getBoundingClientRect();
    return { evRight: ev.right, chipLeft: chip.left };
  });
  expect(r.evRight).toBeLessThan(r.chipLeft);
});

test('chip rows page with the arrow buttons', async ({ page }) => {
  await page.goto('/#guide');
  const row = page.locator('.pagerow', { has: page.locator('#guideChips') });
  const nextBtn = row.locator('.pager.right');
  await expect(nextBtn).toBeVisible();
  await nextBtn.click();
  await page.waitForTimeout(700);
  const sl = await page
    .locator('#guideChips')
    .evaluate((el) => (el as HTMLElement).scrollLeft);
  expect(sl).toBeGreaterThan(0);
  // the left arrow appears once the row has scrolled
  await expect(row.locator('.pager.left')).toBeVisible();
});

test('events page lists upcoming first, then past events with filters', async ({ page }) => {
  await page.goto('/#events');
  const labels = page.locator('#extraContent > .label');
  await expect(labels.nth(0)).toHaveText('Upcoming');
  await expect(labels.nth(1)).toHaveText('Past events');
  // the year/month filters belong to the past archive (second .calbar)
  const bar = page.locator('.calbar').nth(1);
  await expect(bar.locator('.chips').nth(0).locator('.chip')).toHaveCount(2); // 2026 + 2025
  await expect(bar.locator('.chips').nth(1).locator('.chip')).toHaveCount(13);
  // month filter narrows the past list: October 2026 holds two events
  await bar.locator('.chips').nth(1).locator('.chip', { hasText: 'Oct' }).click();
  await expect(page.locator('.evlist.past .ev')).toHaveCount(2);
  // past events never offer registration
  await expect(page.locator('.evlist.past .regbtn')).toHaveCount(0);
  // calendar view: month grid with event days highlighted
  await page.locator('.calbar').first().locator('.seg button', { hasText: 'Calendar' }).click();
  await expect(page.locator('.calgrid')).toBeVisible();
  const has = page.locator('.calcell.has');
  await expect(has.first()).toBeVisible();
  await has.first().click();
  await expect(page.locator('.evlist .ev').first()).toBeVisible();
  // complete-year map: 12 month tiles
  await page.locator('.calbar').nth(1).locator('.chips').nth(1).locator('.chip', { hasText: 'All months' }).click();
  await expect(page.locator('.cayear .calmonth')).toHaveCount(12);
});

test.describe('registration on an upcoming event', () => {
  test.use({ serviceWorkers: 'block' });
  test('upcoming events can be registered for', async ({ page }) => {
    // add one future event on top of the real data
    await page.route('**/events.json', async (route) => {
      const res = await route.fetch();
      const data = await res.json();
      const y = new Date().getFullYear() + 1;
      data.push({ id: 'e2e-future', start: `${y}-03-14`, title: { en: 'Future meetup', ml: 'Future meetup' }, text: { en: '', ml: '' } });
      await route.fulfill({ response: res, json: data });
    });
    await page.goto('/#events');
    const up = page.locator('#extraContent > .evlist').first();
    await expect(up.locator('.ev h3')).toHaveText('Future meetup');
    await up.locator('.regbtn').click();
    await expect(page.locator('.regform')).toBeVisible();
    await page.locator('.regform button[type="submit"]').click();
    await expect(page.locator('.regform .err').first()).toBeVisible();
  });
});

test('Bavaria guide renders as a glassy timeline', async ({ page }) => {
  await page.goto('/#guide');
  const items = page.locator('#guideContent .tl-item');
  await expect(items.first()).toBeVisible();
  // nodes are plain dots; the open section's dot carries the selected glow
  const node = page.locator('#guideContent .tl-node').first();
  await expect(node).toHaveText('');
  await expect(node).toHaveClass(/\bon\b/);
  // the dot itself collapses and re-expands the card
  await node.click();
  await expect(page.locator('#sec-0')).not.toHaveJSProperty('open', true);
  await node.click();
  await expect(page.locator('#sec-0')).toHaveJSProperty('open', true);
  // animated spine + frosted glass on the cards
  const spine = await page
    .locator('#guideContent.timeline')
    .evaluate((el) => getComputedStyle(el, '::before').animationName);
  expect(spine).toBe('tlflow');
  const blur = await page
    .locator('#guideContent .card')
    .first()
    .evaluate((el) => getComputedStyle(el).backdropFilter);
  expect(blur).toContain('blur');
});