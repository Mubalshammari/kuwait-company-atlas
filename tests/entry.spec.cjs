const { test, expect } = require('@playwright/test');

test('the public entry point forwards language, period and selected companies', async ({ page }) => {
  await page.goto('./?lang=en&p=h1#compare/nbk/zain');
  await expect(page).toHaveURL(/\/web\/\?.*#compare\/nbk\/zain$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-select="period"]')).toHaveValue('h1');
  await expect(page.locator('[data-select="compare1"]')).toHaveValue('zain');
});

test('shared 1.x comparisons open the classic dashboard with the original periods', async ({ page }) => {
  await page.goto('./?lang=en&period=2026-Q3&from=2026-Q1&to=2026-Q2#analysis');
  await expect(page).toHaveURL(/classic\.html\?.*#analysis$/);
  await expect(page.locator('#periodA')).toHaveValue('4');
  await expect(page.locator('#periodB')).toHaveValue('5');
});

test('a failed static data request offers a working retry', async ({ page }) => {
  await page.route('**/web/data/atlas.json', route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto('web/?lang=en#watch');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('[data-company]')).toHaveCount(5);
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
