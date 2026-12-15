const { test, expect } = require('@playwright/test');

test('the public entry point forwards language, period and selected companies', async ({ page }) => {
  await page.goto('./?lang=en&p=h1#compare/nbk/zain');
  await expect(page).toHaveURL(/\/web\/\?.*#compare\/nbk\/zain$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-select="period"]')).toHaveValue('h1');
  await expect(page.locator('[data-select="compare1"]')).toHaveValue('zain');
});

test('saved occupancy links retain their periods and language in Atlas 2', async ({ page }) => {
  for (const [source, lang, start, end] of [
    ['./?lang=ar&period=2026-Q3&from=2026-Q1&to=2026-Q2&year=2026#analysis', 'ar', '2026-Q1', '2026-Q2'],
    ['classic.html?lang=en&year=2025', 'en', '2025-Q1', '2025-FY'],
    ['index.html?lang=ar&period=2026-Q1#main', 'ar', '2025-FY', '2026-Q1'],
    ['classic.html?lang=en&from=2026-Q1&to=2026-Q1#analysis', 'en', '2026-Q1', '2026-Q1']
  ]) {
    await page.goto(source);
    await expect(page).toHaveURL(`web/?lang=${lang}&start=${start}&end=${end}#assets/avenues-kw`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('[data-select="start"]')).toHaveValue(start);
    await expect(page.locator('[data-select="end"]')).toHaveValue(end);
  }
  await expect(page.locator('.asset-change .difference strong')).toHaveText('0');
});

test('saved reports and downloads open their Atlas 2 destinations', async ({ page }) => {
  await page.goto('classic.html?lang=en#sources');
  await expect(page).toHaveURL('web/?lang=en#reports');
  await expect(page.locator('main a.report')).toHaveCount(27);
  await page.goto('./?lang=ar#downloads');
  await expect(page).toHaveURL('web/?lang=ar#downloads');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const version = require('../package.json').version;
  await expect(dialog.locator('a.btn.primary')).toHaveAttribute(
    'href', `https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v${version}/Kuwait-Company-Atlas-2.html`
  );
});

test('a failed static data request offers a working retry', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.route('**/web/data/atlas.json', route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto('web/?lang=en#watch');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('[data-company]')).toHaveCount(5);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('an empty watchlist stays empty after refresh and can be repopulated', async ({ page }) => {
  await page.goto('web/?lang=en#watch');
  const rows = page.locator('[data-company]');
  await expect(rows).toHaveCount(5);
  for (let remaining = 4; remaining >= 0; remaining--) {
    await rows.first().locator('[data-do^="star:"]').click();
    await expect(rows).toHaveCount(remaining);
  }
  await page.reload();
  await expect(page.locator('main .empty')).toBeVisible();
  await page.locator('main .empty a[href="#companies"]').click();
  await page.locator('[data-do="star:nbk"]').click();
  await page.locator('nav [href="#watch"]').click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toHaveAttribute('data-company', 'nbk');
});
test('a transient error loading a page script preserves the requested view', async ({ page }) => {
  await page.route('**/web/js/edition.js', route => route.abort('connectionreset'), { times: 1 });
  await page.goto('web/?lang=en&p=h1#compare/nbk/zain');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-select="period"]')).toHaveValue('h1');
  await expect(page.locator('[data-select="compare1"]')).toHaveValue('zain');
});
