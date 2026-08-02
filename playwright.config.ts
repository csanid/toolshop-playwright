import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Workers set to 1, as `ng serve` (dev-mode Angular) handles requests essentially single-threaded, so concurrent
  // workers don't actually run in parallel against it: they queue up behind it and blow past timeouts that are
  // otherwise generous. Override with --workers=N to knowingly test under heavier concurrency.
  workers: 1,
  reporter: 'html',
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:4200',
    // The app uses `data-test`, not Playwright's default `data-testid`.
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'setup',
      testDir: './auth',
      testMatch: /\.setup\.ts$/,
    },
    {
      name: 'smoke',
      use: { ...devices['Desktop Chrome'] },
      testDir: './tests/ui/smoke',
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testDir: './tests/ui',
      testIgnore: '**/smoke/**',
      dependencies: ['setup'],
    },
    {
      // Pure API tests: only use the `request` fixture, no browser/page, no dependency on `setup`
      // since each test gets its own admin token directly via the auth API helper.
      name: 'api',
      testDir: './tests/api',
    },
  ],
});
