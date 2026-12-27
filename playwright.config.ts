import {defineConfig} from '@playwright/test';

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:39761';

export default defineConfig({
  testDir: 'tests',
  timeout: 30000,
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    viewport: {width: 1440, height: 900},
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'npm start -- -H 127.0.0.1 -p 39761',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
