import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  // PW_CHANNEL=msedge uses an installed browser instead of downloading Chromium.
  use: { baseURL: 'http://localhost:4322', channel: process.env.PW_CHANNEL },
  webServer: { command: 'npm run preview -- --port 4322', url: 'http://localhost:4322', reuseExistingServer: false },
});
