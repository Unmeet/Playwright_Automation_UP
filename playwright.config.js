// @ts-check
import { defineConfig, devices } from '@playwright/test';


/**
 * @see https://playwright.dev/docs/test-configuration
 */
const config = ({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  retries: 1, // Number of retries for failed tests. Defaults to 0.
  workers: 3, //no of parallel execution of test files.

  timeout: 20 * 1000, // Maximum time one test can run for.
  expect:{            // Maximum time expect() should wait for the condition to be met. // assertion timeout
    timeout: 5 * 1000,
  },

  reporter: 'html', // Generates a HTML report after the test run

  use:{

    actionTimeout: 10 *1000, // Maximum time each action such as `click()` can take. Defaults to 0 (no limit).
    navigationTimeout: 20 *1000, // Maximum time for the navigation methods like `goto()` to complete. Defaults to 30 seconds, pass 0 to disable timeout.

    browserName: 'chromium',  
    headless: false, // Run tests in headless mode or not
    ignoreHttpsError: true, // SSL Certification Allow
    permissions: ['geolocation'], //Location allow
    screenshot: 'only-on-failure', // Capture screenshot on test failure
    video: 'retain-on-failure',
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'only-on-failure', // Capture trace on test failure
  },

});

module.exports = config;

