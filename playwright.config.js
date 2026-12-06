// @ts-check
const { defineConfig } = require('@playwright/test');

/** Base URL of the local ShopLab server kit (see shoplab-server/README.md). */
const SHOPLAB_URL = process.env.SHOPLAB_URL || 'http://localhost:3000';

/**
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  retries: 1, // Number of retries for failed tests. Defaults to 0.
  workers: 3, // No of parallel execution of test files.

  timeout: 20 * 1000, // Maximum time one test can run for.
  expect: {
    timeout: 5 * 1000, // Maximum time expect() should wait for the condition to be met.
  },

  reporter: 'html', // Generates a HTML report after the test run

  // Starts the ShopLab server kit (real HTTP API on localhost:3000) before the tests run.
  webServer: {
    command: 'node shoplab-server/server.js',
    url: `${SHOPLAB_URL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 30 * 1000,
  },

  // Resets the ShopLab data to its seed once per run.
  globalSetup: require.resolve('./tests/api/global-setup.js'),

  projects: [
    {
      name: 'ui',
      testIgnore: 'api/**',
      use: {
        actionTimeout: 10 * 1000, // Maximum time each action such as `click()` can take.
        navigationTimeout: 20 * 1000, // Maximum time for navigation methods like `goto()`.

        browserName: 'chromium',
        headless: false, // Run tests in headless mode or not
        ignoreHTTPSErrors: true, // SSL Certification Allow
        permissions: ['geolocation'], // Location allow
        screenshot: 'only-on-failure', // Capture screenshot on test failure
        video: 'retain-on-failure',
        trace: 'retain-on-failure', // Capture trace on test failure
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      retries: 0, // API tests must be deterministic; no retries hiding failures.
      use: {
        baseURL: SHOPLAB_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
