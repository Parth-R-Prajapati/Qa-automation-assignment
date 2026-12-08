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
      testDir: './tests',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { storageState: 'playwright/.auth/standard_user.json' },
    },
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'legacy',
      testDir: './tests/legacy',
    },
    {
      name: 'exploratory',
      testDir: './tests/exploratory',
    },
  ],
});
