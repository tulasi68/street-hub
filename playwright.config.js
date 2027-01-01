// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * StreetHub Playwright config
 *
 * Default: serves the static preview (no Worker required).
 * Authenticated / API flows need a running Worker + secrets and are
 * marked with test.skip or tagged @live — enable them against a
 * staging deployment by setting BASE_URL and STREETHUB_LIVE=1.
 */
module.exports = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  timeout: 30_000,
  expect: { timeout: 8_000 },

  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'en-IN',
  },

  projects: [
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 13'] },
    },
  ],

  // Start a static server for the preview UI when BASE_URL is not set.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npx --yes serve . -l 4173',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
