/**
 * Smoke Test Configuration
 *
 * This configuration defines the test matrix for smoke testing:
 * - Browsers: Chrome (Chromium) and Safari (WebKit)
 * - Viewports: Desktop and Mobile
 * - Execution: Sequential (one at a time, no parallel)
 */

module.exports = {
  browsers: [
    {
      name: 'chromium',
      displayName: 'Chrome'
    },
    {
      name: 'webkit',
      displayName: 'Safari'
    }
  ],

  viewports: [
    {
      name: 'desktop',
      width: 1920,
      height: 1080
    },
    {
      name: 'mobile',
      width: 375,
      height: 667
    }
  ],

  // Test combinations: Chrome Desktop, Chrome Mobile, Safari Desktop, Safari Mobile
  combinations: [
    { browser: 'chromium', viewport: 'desktop', displayName: 'Chrome Desktop (1920x1080)' },
    { browser: 'chromium', viewport: 'mobile', displayName: 'Chrome Mobile (375x667)' },
    { browser: 'webkit', viewport: 'desktop', displayName: 'Safari Desktop (1920x1080)' },
    { browser: 'webkit', viewport: 'mobile', displayName: 'Safari Mobile (375x667)' }
  ],

  // Smoke test settings
  settings: {
    parallel: 1, // Run tests one at a time
    headless: true,
    timeout: 60000,
    retries: 0 // No retries in smoke tests for true pass/fail
  }
};
