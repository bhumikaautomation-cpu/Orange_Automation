import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
    timeout: 90000,
  expect: {
    timeout: 20000,
  },

  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-report.xml' }],
  ],
  use: {
    headless: true,
    actionTimeout: 70000,
    navigationTimeout: 30000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: process.env.CI ? undefined : 'chrome',
        viewport: { width: 1920, height: 1080 },
        deviceScaleFactor: undefined,
      },
    },
  ],
});