const { test, expect } = require('@playwright/test');

const picker = page => page.locator('header select[data-select="theme"]');

async function checkTheme(page, preference, effective = preference) {
  await expect(picker(page)).toHaveValue(preference);
  await expect(page.locator('html')).toHaveAttribute('data-preference', preference);
  await expect(page.locator('html')).toHaveAttribute('data-theme', effective);
}

// Measure actual foreground and surface colors rather than assuming any palette.
function luminance(rgb) {
  const [r, g, b] = rgb.match(/[\d.]+/g).map(n => {
    const c = Number(n) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('the first loading frame uses the saved theme before the data loader runs', async ({ page }) => {
  await page.route('**/web/js/boot.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => {
    localStorage.setItem('atlas2:theme', 'dark');
    requestAnimationFrame(function capture() {
      if (!document.body) return requestAnimationFrame(capture);
      window.firstFrame = {
        theme: document.documentElement.dataset.theme,
        scheme: getComputedStyle(document.documentElement).colorScheme,
        background: getComputedStyle(document.body).backgroundColor
      };
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('web/');
  await expect(page.locator('.boot')).toBeVisible();
  const frame = await page.waitForFunction(() => window.firstFrame);
  const { theme, scheme, background } = await frame.jsonValue();
  expect(theme).toBe('dark');
  expect(scheme).toBe('dark');
  expect(luminance(background)).toBeLessThan(0.1);
});

test('system mode follows device changes and keyboard overrides sync across tabs', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('web/?lang=en');
  await checkTheme(page, 'system', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await checkTheme(page, 'system', 'light');
  await expect(picker(page)).toHaveAccessibleName(/\S/);
  await picker(page).press('d');
  await expect(picker(page)).toBeFocused();
  await checkTheme(page, 'dark');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.emulateMedia({ colorScheme: 'light' });
  await checkTheme(page, 'dark');
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: 'dark' });
  await other.goto('web/?lang=ar#reports');
  await checkTheme(other, 'dark');
  await picker(other).selectOption('light');
  await checkTheme(other, 'light');
  await checkTheme(page, 'light');
  await picker(page).selectOption('system');
  await checkTheme(page, 'system', 'light');
  await checkTheme(other, 'system', 'dark');
  await other.evaluate(() => localStorage.setItem('atlas2:theme', 'invalid'));
  await other.reload();
  await checkTheme(other, 'system', 'dark');
});

test('a saved preference survives closing the last page and reopening another view', async ({ page, context }) => {
  await page.goto('web/?lang=ar');
  await picker(page).selectOption('light');
  await page.close();
  const reopened = await context.newPage();
  await reopened.emulateMedia({ colorScheme: 'dark' });
  await reopened.goto('web/?lang=en#brief');
  await checkTheme(reopened, 'light');
  await expect(reopened.locator('.brief-sheet')).toBeVisible();
});

test('blocked storage leaves the picker and comparison history usable', async ({ page }) => {
  page.on('pageerror', error => expect.soft(error.message).toBe(''));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Unavailable', 'SecurityError'); }
  }));
  await page.goto('web/?lang=ar&p=q1#compare/nbk/jazeera');
  await checkTheme(page, 'system', 'dark');
  await picker(page).selectOption('light');
  await checkTheme(page, 'light');
  await page.locator('header [data-do="lang"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.locator('nav a[href="#reports"]').click();
  await expect(page.locator('main a.report')).toHaveCount(27);
  await page.goBack();
  await expect(page.locator('.compare .bar-row').last()).toContainText('-1.06');
  await checkTheme(page, 'light');
});

test('both palettes keep primary and secondary text legible', async ({ page }) => {
  await page.goto('web/?lang=ar');
  for (const theme of ['light', 'dark']) {
    await picker(page).selectOption(theme);
    await checkTheme(page, theme);
    for (const selector of ['.metric-title', '.metric .stat', '.graph-card .panel-top p', '.firm small']) {
      const [fg, bg] = await page.locator(selector).first().evaluate(el => [
        getComputedStyle(el).color, getComputedStyle(el.closest('.panel')).backgroundColor
      ]);
      const [low, high] = [luminance(fg), luminance(bg)].sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05), theme + ' ' + selector).toBeGreaterThanOrEqual(4.5);
      expect(luminance(bg) < 0.2, theme + ' panel behind ' + selector).toBe(theme === 'dark');
    }
  }
});

test('dark and light screens print the same light brief and comparison', async ({ page }) => {
  await page.goto('web/?lang=ar');
  for (const route of ['brief', 'compare']) {
    await page.locator('nav [href="#' + route + '"]').click();
    const panel = page.locator('main .panel').first();
    await expect(page.locator('main')).toHaveAttribute('data-page', route);
    const printedColors = [];
    for (const theme of ['dark', 'light']) {
      await picker(page).selectOption(theme);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
      await expect(picker(page)).toBeHidden();
      if (route === 'brief')
        await expect(page.locator('.brief-title')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      printedColors.push(await panel.evaluate(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]));
      await page.emulateMedia({ media: 'screen' });
      await checkTheme(page, theme);
    }
    expect(printedColors[0]).toEqual(printedColors[1]);
    expect(luminance(printedColors[0][1])).toBeGreaterThan(0.8);
  }
});

test.describe('touch layouts', () => {
  test.use({ hasTouch: true, isMobile: true });
  for (const lang of ['ar', 'en']) {
    test(lang + ' phone and tablet orientations keep the theme picker reachable', async ({ page }) => {
      await page.goto('web/?lang=' + lang);
      await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      for (const [width, height] of [[320, 640], [390, 844], [844, 390], [820, 1180], [1180, 820]]) {
        await page.setViewportSize({ width, height });
        await picker(page).selectOption('dark');
        await expect(picker(page)).toBeInViewport({ ratio: 1 });
        await picker(page).tap();
        await page.keyboard.press('Escape');
        await page.locator('header [data-do="export"]').tap();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.locator('dialog [data-do="close"]').tap();
        await checkTheme(page, 'dark');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
        await picker(page).selectOption('light');
        await checkTheme(page, 'light');
      }
    });
  }
});
