import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    headless: !!process.env.CI,
    launchOptions: { slowMo: Number(process.env.SLOW_MO) || 0 },
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'ui',
      testMatch: /ui\/.*\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: 'playwright/.auth/standard_user.json' },
    },
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
    },
    {
      name: 'legacy',
      testMatch: /legacy\/.*\.spec\.ts/,
    },
    {
      name: 'exploratory',
      testMatch: /exploratory\/.*\.spec\.ts/,
    },
  ],
});