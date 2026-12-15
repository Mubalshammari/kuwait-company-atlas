const { test, expect } = require('@playwright/test');
const { readFile } = require('node:fs/promises');

const control = (page, key) => page.locator('[data-do="' + key + '"]');
const picker = (page, key) => page.locator('select[data-select="' + key + '"]');

async function navigate(page, route) {
  const menu = page.locator('button[data-do="menu"]');
  if (await menu.isVisible()) await menu.click();
  const item = page.locator('nav a[href="#' + route + '"]');
  await item.click();
  await expect(item).toHaveAttribute('aria-current', 'page');
}

async function exportCSV(page) {
  await control(page, 'export').click();
  const pending = page.waitForEvent('download');
  await control(page, 'csv').click();
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(/\.csv$/i);
  const data = await readFile(await file.path(), 'utf8');
  return data.trim().split(/\r?\n/);
}

// Every UI test gets an isolated browser context. Observe errors from the
// first navigation, including errors that don't prevent a page from rendering.
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => expect.soft(error.message, 'Uncaught page error').toBe(''));
  page.on('response', response => {
    if (response.status() >= 400) {
      expect.soft(response.status(), response.url()).toBeLessThan(400);
    }
  });
});

test('the public JSON feed is consistent with the company directory', async ({ request, page }) => {
  const response = await request.get('web/data/atlas.json');
  await expect(response).toBeOK();
  const { companies, periods, assets, projects } = await response.json();
  expect(companies.map(c => c.id).sort()).toEqual(['jazeera', 'kfh', 'mabanee', 'nbk', 'zain']);
  expect(periods).toHaveLength(7);
  expect(assets).toHaveLength(4);
  expect(projects).toHaveLength(5);
  for (const asset of assets) {
    expect(asset.pages).toHaveLength(periods.length);
    expect(asset.occupancy).toHaveLength(periods.length);
  }
  await page.goto('web/?lang=ar#companies');
  await expect(page.locator('[data-company]')).toHaveCount(companies.length);
  for (const company of companies) {
    const row = page.locator('[data-company="' + company.id + '"]');
    await expect(row).toContainText(company.ar);
    await expect(row).toContainText(company.profits.m9.current.toFixed(2));
    for (const id of ['q1', 'h1', 'm9']) {
      const { current, previous, url } = company.profits[id];
      expect(Number.isFinite(current) && Number.isFinite(previous)).toBe(true);
      expect(url).toMatch(/^https:\/\/.+#page=\d+$/);
    }
  }
});

test('switching periods recalculates totals and per-quarter chart values', async ({ page }) => {
  await page.goto('web/?lang=ar');
  const total = page.locator('.metrics a[href="#sectors"]');
  await expect(total).toContainText('1,371.1');
  await expect(page.locator('.point')).toHaveCount(7);
  await picker(page, 'period').selectOption('h1');
  await expect(total).toContainText('949.0');
  await expect(page.locator('.point')).toHaveCount(6);
  await picker(page, 'period').selectOption('q1');
  await expect(total).toContainText('407.5');
  await picker(page, 'chartFirm').selectOption('jazeera');
  await control(page, 'chartType').click();
  await expect(page.locator('.column')).toHaveCount(5);
  const points = page.locator('.point');
  await points.first().press('End');
  await expect(points.last()).toBeFocused();
  await expect(points.last()).toHaveAttribute('aria-label', /-1\.06/);
  await points.last().press('ArrowLeft');
  await expect(points.nth(3)).toBeFocused();
  await control(page, 'method').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('keyboard search, watchlist persistence and printable executive brief', async ({ page }) => {
  await page.goto('web/?lang=ar');
  await expect(page.locator('.watch-row')).toHaveCount(5);
  await page.keyboard.press('Control+k');
  await page.locator('#query').fill('nbk');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#company\/nbk$/);
  await control(page, 'star:nbk').click();
  await navigate(page, 'brief');
  const contributions = page.locator('.contribution');
  await expect(contributions).toHaveCount(4);
  await page.reload();
  await expect(contributions).toHaveCount(4);
  await expect(contributions.filter({ hasText: 'NBK' })).toHaveCount(0);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('nav')).toBeHidden();
  await expect(contributions.first()).toBeVisible();
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
});

test('directory combines sector, Arabic search and sorting with watchlist editing', async ({ page }) => {
  await page.goto('web/?lang=ar#companies');
  const rows = page.locator('[data-company]');
  await picker(page, 'sort').selectOption('growth');
  await expect(rows.first()).toHaveAttribute('data-company', 'zain');
  await picker(page, 'sector').selectOption('Banking');
  await expect(rows).toHaveCount(2);
  await page.locator('#firm-query').fill('بيت');
  await expect(rows).toHaveCount(1);
  await control(page, 'star:kfh').click();
  await page.locator('#firm-query').fill('nothing-matches-this');
  await control(page, 'clearFilter').click();
  await expect(rows).toHaveCount(5);
  await navigate(page, 'watch');
  await expect(rows).toHaveCount(4);
  await expect(page.locator('[data-company="kfh"]')).toHaveCount(0);
});

test('compare deep links preserve choices and export only selected companies', async ({ page }) => {
  await page.goto('web/?lang=ar#compare/nbk/kfh');
  await control(page, 'add').click();
  await picker(page, 'compare2').selectOption('jazeera');
  await expect(page).toHaveURL(/#compare\/nbk\/kfh\/jazeera$/);
  await page.reload();
  await expect(picker(page, 'compare2')).toHaveValue('jazeera');
  await picker(page, 'period').selectOption('q1');
  await expect(page.locator('.loss')).toHaveCount(1);
  await control(page, 'remove:1').click();
  await expect(page.locator('.bar-row')).toHaveCount(2);
  const lines = await exportCSV(page);
  expect(lines).toHaveLength(3);
  expect(lines[0]).toContain('"الربع الأول 2026 (KWD M)","الربع الأول 2025 (KWD M)"');
  expect(lines[1]).toContain('NBK');
  expect(lines[2]).toContain('JAZEERA');
  expect(lines[2]).toContain('-1.06');
  expect(lines.join('\n')).not.toContain('KFH');
});

test('missing occupancy stays blank and source links follow the selected property', async ({ page }) => {
  await page.goto('web/?lang=ar#assets');
  await expect(page.locator('.asset-hero')).toContainText('98%');
  await picker(page, 'asset').selectOption('avenues-bh');
  await expect(page.locator('.asset-hero')).toContainText('86%');
  await expect(page.locator('.dot, .column')).toHaveCount(3);
  await expect(page.locator('.history-link').first()).toHaveAttribute('href', /#page=8$/);
  await expect(page.locator('.history-link').filter({ hasText: '—' })).toHaveCount(4);
  const csv = await exportCSV(page);
  expect(csv).toHaveLength(8);
  expect(csv.filter(line => line.includes(',"",'))).toHaveLength(4);
  await page.locator('.tabs a[href="#assets/projects"]').click();
  await expect(page.locator('.proj')).toHaveCount(5);
  expect(await exportCSV(page)).toHaveLength(6);
});

test('occupancy comparisons survive reload and remain shareable without clipboard access', async ({ page }) => {
  // Exercise the manual-copy path without touching the system clipboard.
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('web/?lang=en&start=2026-Q1&end=2026-Q3#assets/avenues-kw');
  const difference = page.locator('.asset-change .difference');
  await expect(difference).toContainText(/\+1\s*percentage point\b/);
  await expect(picker(page, 'start')).toHaveValue('2026-Q1');
  await expect(picker(page, 'end')).toHaveValue('2026-Q3');
  await picker(page, 'start').selectOption('2026-Q2');
  await expect(difference).toContainText(/0\s*percentage points\b/);
  await page.reload();
  await expect(picker(page, 'start')).toHaveValue('2026-Q2');
  await expect(picker(page, 'end')).toHaveValue('2026-Q3');
  await page.locator('.asset-compare [data-do="share"]').click();
  const link = new URL(await page.locator('#copy-text').inputValue());
  expect(link.searchParams.get('lang')).toBe('en');
  expect(link.searchParams.get('start')).toBe('2026-Q2');
  expect(link.searchParams.get('end')).toBe('2026-Q3');
  expect(link.hash).toBe('#assets/avenues-kw');
});

test('a project deep link highlights just the requested project', async ({ page }) => {
  await page.goto('web/#assets/projects/riyadh');
  const selected = page.locator('.proj.highlighted');
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveAttribute('id', 'project-riyadh');
  await expect(selected).toBeInViewport();
  await expect(selected).toContainText('96%');
});

test('the project snapshot stays dated and links to the selected project', async ({ page }) => {
  await page.goto('web/?lang=en&p=q1#home');
  await expect(page.locator('.project-summary')).toContainText('Q3 2026');
  await page.locator('.mini-rows a').filter({ hasText: 'Khobar' }).click();
  await expect(page.locator('.proj.highlighted')).toHaveAttribute('id', 'project-khobar');
  await expect(page.locator('.proj.highlighted')).toBeInViewport();
});

test('back and forward restore the view, language and reporting period together', async ({ page }) => {
  await page.goto('web/?lang=ar&p=h1#home');
  await navigate(page, 'compare');
  await page.locator('header [data-do="lang"]').click();
  await picker(page, 'period').selectOption('q1');
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(picker(page, 'period')).toHaveValue('h1');
  await expect(page.locator('.metric.teal')).toContainText('949.0');
  await page.goForward();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(picker(page, 'period')).toHaveValue('q1');
  await expect(page.locator('.compare .key')).toContainText('Q1 2025');
});

test('a shared overview reopens the same chart and company', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('web/?lang=en&p=q1#home');
  await picker(page, 'chartFirm').selectOption('jazeera');
  await control(page, 'chartType').click();
  await control(page, 'export').click();
  await control(page, 'share').click();
  const link = new URL(await page.locator('#copy-text').inputValue());
  expect(link.origin + link.pathname).toBe('https://mubalshammari.github.io/kuwait-company-atlas/web/');
  await page.goto('web/' + link.search + link.hash);
  await page.reload();
  await expect(picker(page, 'chartFirm')).toHaveValue('jazeera');
  await expect(page.locator('.graph.bars .column')).toHaveCount(5);
  await expect(page.locator('.chart-summary')).toContainText('-1.06');
});

test('keyboard focus follows the mobile drawer and refreshed period controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('web/?lang=ar');
  const menu = page.locator('button.menu');
  await menu.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.close-menu')).toBeFocused();
  await expect(page.locator('.workspace')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.locator('.workspace')).toHaveJSProperty('inert', false);
  const period = picker(page, 'period');
  await period.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(period).toHaveValue('q1');
  await expect(period).toBeFocused();
});

test('report filters apply to page links and downloads', async ({ page }) => {
  await page.goto('web/?lang=en#reports');
  const reports = page.locator('main a.report');
  await expect(reports).toHaveCount(27);
  const files = await reports.evaluateAll(links => links.map(link => link.href.split('#')[0]));
  expect(new Set(files).size).toBe(26);
  await picker(page, 'reportFirm').selectOption('zain');
  await picker(page, 'year').selectOption('2025');
  await expect(reports).toHaveCount(1);
  await expect(reports).toContainText('Zain');
  const href = await reports.getAttribute('href');
  expect(href).toMatch(/^https:\/\/.+#page=\d+$/);
  const csv = await exportCSV(page);
  expect(csv).toHaveLength(2);
  expect(csv[1]).toContain(href);
});

test('release and offline links point to the current package', async ({ page }) => {
  const version = 'v' + require('../package.json').version;
  const base = 'https://github.com/Mubalshammari/kuwait-company-atlas/releases/';
  const html = base + 'download/' + version + '/Kuwait-Company-Atlas-2.html';
  await page.goto('web/?lang=en#downloads');
  await expect(page.getByRole('dialog')).toContainText(version);
  await expect(page.locator('dialog a.primary')).toHaveAttribute('href', html);
  await expect(page.locator('dialog a[href*="/releases/tag/"]')).toHaveAttribute('href', base + 'tag/' + version);
  await page.keyboard.press('Escape');
  await control(page, 'export').click();
  await expect(page.locator('dialog a.result')).toHaveAttribute('href', html);
});

test('a loss in the base period does not turn into zero percent growth', async ({ page }) => {
  const snapshot = structuredClone(require('../web/data/atlas.json'));
  for (const company of snapshot.companies) company.profits.m9.previous = -1;
  await page.route('**/web/data/atlas.json', route => route.fulfill({ json: snapshot }));
  await page.goto('web/?lang=en#brief');
  await expect(page.locator('.brief-title h2')).toHaveText('Net profit recorded');
  await navigate(page, 'home');
  await expect(page.locator('.metric.gold')).toContainText('No comparable rate');
});

test('mobile navigation and language switch keep the current section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('web/?lang=en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('button[data-do="menu"]')).toBeVisible();
  await navigate(page, 'sectors');
  await expect(page.locator('.sector')).toHaveCount(4);
  await page.locator('header [data-do="lang"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('h1')).toContainText('القطاعات');
  await navigate(page, 'home');
  await control(page, 'alerts').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await control(page, 'close').click();
  await expect(page.getByRole('dialog')).toBeHidden();
});
