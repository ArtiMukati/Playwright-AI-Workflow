// @ts-check
import { defineConfig, devices } from '@playwright/test';
import { TIMEOUT } from 'node:dns';
import { url } from 'node:inspector';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
const config = {
  testDir: './tests',
  /* Run tests in files in parallel */
  reporter: 'html',
  expect: {
      timeout: 40 * 1000 // 40 seconds
  },
  use: {
    
    launchOptions: {
      args: [
        '--incognito',                    // incognito mode
        '--disable-extensions',           // block browser extensions
        '--disable-notifications',        // block notification popups
      ]
    },
    browserName: 'chromium',
    timeout: 30000,
    actiontimeout: 30000,
    headless: false,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    navigationTimeout: 30000,

  },
};
module.exports = config

