// playwright.config.js
// Purpose: Playwright test runner configuration for Etsy hybrid framework
// Layer: Utility

require('dotenv').config();
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  timeout: 30000,
  expect: {
    timeout: 10000
  },
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI === 'true' ? 2 : 1,
  reporter: [
    ["html", { outputFolder: 'playwright-report', open: 'never' }],
    ["list"],
    ["json", { outputFile: 'test-results/results.json' }],
    ["./node_modules/allure-playwright"]
  ],
  use: {
    baseURL: process.env.BASE_URL,
    headless: process.env.HEADLESS === 'true',
    viewport: { width: 1280, height: 720 },
    locale: 'en-US',
    screenshot: 'only-on-failure',
    screenshotDir: './test-results/screenshots',
    video: 'retain-on-failure',
    videoDir: './test-results/videos',
    trace: 'retain-on-failure',
    traceDir: './test-results/traces'
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' }
    },
    {
      name: 'firefox',
      use: { browserName: 'firefox' }
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' }
    },
    {
      name: 'mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 1080, height: 1920 },
        userAgent: 'Mozilla/5.0 (Linux; Android 11; Pixel 5)' 
      }
    }
  ]
});
