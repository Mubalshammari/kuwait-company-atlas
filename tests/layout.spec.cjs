const { test, expect } = require('@playwright/test');

const routes = {
  home: '.metrics',
  companies: '#firm-query',
  sectors: '.sector',
  assets: '.asset-hero',
  'assets/projects': '.proj',
  'assets/avenues-bh': '.asset-history',
  'company/mabanee': '.company-heading',
  'company/nbk': '.company-heading',
  brief: '.brief-sheet',
  watch: '#firm-query',
  'compare/nbk/kfh/zain': '.compare-choice',
  reports: 'a.report'
};

for (const lang of ['ar', 'en']) {
  test(lang + ' dashboard fits phones, tablets and laptops', async ({ page, baseURL }) => {
    const errors = [];
    const origin = new URL(baseURL).origin;
    page.on('pageerror', error => errors.push(error.message));
    // No external resources are required for the application itself.
    await page.route('**/*', route => {
      const request = route.request();
      if (new URL(request.url()).origin !== origin) {
        errors.push('External load: ' + request.url());
        return route.abort();
      }
      return route.continue();
    });

    for (const [route, target] of Object.entries(routes)) {
      await test.step(route, async () => {
        await page.goto('web/?lang=' + lang + '#' + route);
        const section = route.split('/')[0];
        const nav = section === 'company' ? 'companies' : section;
        await expect(page.locator('nav [aria-current="page"]')).toHaveAttribute('href', '#' + nav);
        await expect(page.locator('main ' + target).first()).toBeVisible();
        if (section === 'company') {
          await expect(page.locator('.company-heading img').first()).toHaveClass(new RegExp(route.split('/')[1]));
        }
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map(image => image.decode()));
        });
        await expect(page.locator('svg.ico:empty')).toHaveCount(0);
        for (const width of [320, 390, 640, 768, 850, 960, 1080, 1366]) {
          await page.setViewportSize({ width, height: 860 });
          // Inner data tables may scroll horizontally, the document must not.
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          expect.soft(overflow, route + ' at ' + width + 'px').toBe(0);
        }
      });
    }
    expect(errors).toEqual([]);
  });
}
