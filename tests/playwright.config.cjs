const { defineConfig } = require('@playwright/test');
const path = require('node:path');

const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const baseURL = process.env.ATLAS_BASE_URL || 'http://127.0.0.1:4179/';

module.exports = defineConfig({
  testDir: __dirname,
  outputDir: path.resolve(__dirname, '..', 'test-results'),
  reporter: 'list',
  workers: 2,
  forbidOnly: !!process.env.CI,
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    baseURL,
    viewport: { width: 1366, height: 860 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  webServer: process.env.ATLAS_BASE_URL ? undefined : {
    cwd: path.resolve(__dirname, '..'),
    command: `"${python}" -m http.server 4179 --bind 127.0.0.1`,
    url: baseURL + 'web/',
    stderr: 'ignore'
  }
});
