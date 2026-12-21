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
  const selector = page.locator('.staterow .chip');
  await expect(selector).toHaveCount(16);
  await expect(selector.first()).toHaveText('Bavaria');
  await expect(selector.first()).toHaveAttribute('aria-pressed', 'true');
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

test('other states show an updated-soon panel', async ({ page }) => {
  await page.goto('/#guide');
  const selector = page.locator('.staterow .chip');
  await expect(selector).toHaveCount(16);
  await expect(page.locator('#guideIntro')).toHaveCount(1); // Bavaria's lead
  await selector.nth(1).click(); // Baden-Württemberg — content pending
  await expect(page.locator('.sooncard h2')).toHaveText('Baden-Württemberg');
  await expect(page.locator('.sooncard p')).toContainText('updated soon');
  await expect(page.locator('#guideChips')).toHaveCount(0);
  await expect(page.locator('#guideIntro')).toHaveCount(0); // lead is Bavaria-only
  await selector.nth(0).click(); // back to Bavaria
  await expect(page.locator('#guideChips .chip')).toHaveCount(9);
  await expect(page.locator('#guideIntro')).toHaveCount(1);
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
  // the state row loads at its left edge: the right arrow pages in,
  // the left arrow pages back out and then hides
  const staterow = page.locator('.pagerow', { has: page.locator('.staterow') });
  await expect(staterow.locator('.pager.left')).toBeHidden();
  await expect(staterow.locator('.pager.right')).toBeVisible();
  await staterow.locator('.pager.right').click();
  await page.waitForTimeout(700);
  const ssl1 = await page
    .locator('.staterow')
    .evaluate((el) => (el as HTMLElement).scrollLeft);
  expect(ssl1).toBeGreaterThan(0);
  await staterow.locator('.pager.left').click();
  await page.waitForTimeout(700);
  const ssl2 = await page
    .locator('.staterow')
    .evaluate((el) => (el as HTMLElement).scrollLeft);
  expect(ssl2).toBe(0);
  await expect(staterow.locator('.pager.left')).toBeHidden();
});

test('events page offers a calendar with year and month filters', async ({ page }) => {
  await page.goto('/#events');
  const bar = page.locator('.calbar');
  await expect(bar).toBeVisible();
  // year chips (2026 + 2025) and month chips (All months + 12)
  await expect(bar.locator('.chips').nth(0).locator('.chip')).toHaveCount(2);
  await expect(bar.locator('.chips').nth(1).locator('.chip')).toHaveCount(13);
  // month filter narrows the list: October 2026 holds two events
  await bar.locator('.chips').nth(1).locator('.chip', { hasText: 'Oct' }).click();
  await expect(page.locator('.evlist .ev')).toHaveCount(2);
  // calendar view: month grid with event days highlighted
  await bar.locator('.seg button', { hasText: 'Calendar' }).click();
  await expect(page.locator('.calgrid')).toBeVisible();
  const has = page.locator('.calcell.has');
  await expect(has.first()).toBeVisible();
  await has.first().click();
  await expect(page.locator('.evlist .ev').first()).toBeVisible();
  // registration form opens per event and validates empty input
  await page.locator('.regbtn').first().click();
  await expect(page.locator('.regform')).toBeVisible();
  await page.locator('.regform button[type="submit"]').click();
  await expect(page.locator('.regform .err').first()).toBeVisible();
  // complete-year map: 12 month tiles
  await bar.locator('.chips').nth(1).locator('.chip', { hasText: 'All months' }).click();
  await expect(page.locator('.cayear .calmonth')).toHaveCount(12);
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