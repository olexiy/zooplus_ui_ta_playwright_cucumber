import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { Browser, chromium, firefox, webkit } from '@playwright/test';
import { CustomWorld } from './world';

let browser: Browser;

BeforeAll(async function () {
  // Browser will be launched per scenario for better isolation
});

Before(async function (this: CustomWorld) {
  // Get browser type from environment variable or default to chromium
  const browserType = process.env.BROWSER || 'chromium';

  // Get viewport configuration from environment or use defaults
  const viewportWidth = parseInt(process.env.VIEWPORT_WIDTH || '1920', 10);
  const viewportHeight = parseInt(process.env.VIEWPORT_HEIGHT || '1080', 10);

  // Launch browser
  switch (browserType) {
    case 'firefox':
      this.browser = await firefox.launch({ headless: process.env.HEADLESS !== 'false' });
      break;
    case 'webkit':
      this.browser = await webkit.launch({ headless: process.env.HEADLESS !== 'false' });
      break;
    default:
      this.browser = await chromium.launch({ headless: process.env.HEADLESS !== 'false' });
  }

  // Create a new browser context with configurable viewport
  this.context = await this.browser.newContext({
    viewport: { width: viewportWidth, height: viewportHeight },
    acceptDownloads: true,
    recordVideo: process.env.VIDEO ? { dir: './reports/videos' } : undefined,
    // Mobile user agent for mobile viewports
    ...(viewportWidth < 768 ? {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
      isMobile: true,
      hasTouch: true
    } : {})
  });

  // Create a new page
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, { pickle, result }) {
  // Take screenshot on failure
  if (result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot({
      path: `./reports/screenshots/${pickle.name.replace(/\s+/g, '_')}_${Date.now()}.png`,
      fullPage: true
    });
    this.attach(screenshot, 'image/png');
  }

  // Close the page
  if (this.page) {
    await this.page.close();
  }

  // Close the context
  if (this.context) {
    await this.context.close();
  }

  // Close the browser
  if (this.browser) {
    await this.browser.close();
  }
});

AfterAll(async function () {
  // Cleanup if needed
});
