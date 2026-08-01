import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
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
      testDir: './tests/smoke',
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testDir: './tests',
      testIgnore: '**/smoke/**',
      dependencies: ['setup'],
    },
  ],
});
