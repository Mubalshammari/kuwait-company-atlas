const { test, expect } = require('@playwright/test');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function checkEmbeddedImages(page) {
  await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())));
  await expect(page.locator('img:not([src^="data:image/"])')).toHaveCount(0);
}

test('portable HTML opens from disk and navigates offline with embedded images', async ({ context, page }) => {
  const root = path.resolve(__dirname, '..');
  execFileSync(process.execPath, ['scripts/offline.mjs'], { cwd: root });
  const file = pathToFileURL(path.join(root, 'dist', 'Kuwait-Company-Atlas-2.html'));
  const requests = [];
  page.on('request', request => {
    if (!request.url().startsWith('data:')) requests.push(request.url());
  });
  await context.setOffline(true);
  await page.goto(file.href);
  await expect(page.locator('.sidebar .about i')).toHaveText('v' + require('../package.json').version);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('.watch-row img')).toHaveCount(5);
  await checkEmbeddedImages(page);
  const theme = page.locator('header [data-select="theme"]');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.panel').first()).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.locator('header [data-do="lang"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.locator('nav [href="#assets"]').click();
  await expect(page.locator('.asset-hero img')).toBeVisible();
  await checkEmbeddedImages(page);
  await page.locator('[data-select="start"]').selectOption('2026-Q1');
  await expect(page.locator('.asset-change .difference')).toContainText('+1');
  expect(requests).toEqual([file.href]);
  await page.reload();
  await expect(theme).toHaveValue('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.asset-change .difference')).toContainText('+1');
  await theme.selectOption('system');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('an API outage keeps the comparison available until service recovers', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atlas2:theme', 'dark'));
  // Mirror the marker that the ASP.NET host sets on the shared entry page.
  await page.route(url => url.pathname.endsWith('/web/'), async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      'name="atlas-data" content="static"', 'name="atlas-data" content="api"'
    );
    await route.fulfill({ response, body });
  });
  const calls = [];
  await page.route('**/api/v1/atlas', route => {
    calls.push('api');
    return calls.length === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: require('../web/data/atlas.json') });
  });
  await page.route('**/web/data/atlas.json', route => {
    calls.push('snapshot');
    return route.continue();
  });
  await page.goto('web/?lang=en&p=q1#compare/jazeera/nbk');
  const note = page.locator('.offline-note');
  await expect(note).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(note).toContainText('bundled snapshot');
  await expect(page.locator('.compare .bar-row').first()).toContainText('-1.06');
  expect(calls).toEqual(['api', 'snapshot']);
  await page.locator('header [data-do="lang"]').click();
  await expect(note).toContainText('نسخة محفوظة');
  await page.reload();
  await expect(page.locator('[data-select="compare0"]')).toHaveValue('jazeera');
  await expect(page.locator('[data-select="period"]')).toHaveValue('q1');
  await expect(note).toHaveCount(0);
  await expect(page.locator('header [data-select="theme"]')).toHaveValue('dark');
  expect(calls).toEqual(['api', 'snapshot', 'api']);
});
