# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a BDD (Behavior-Driven Development) test automation framework for testing the Zooplus.de e-commerce website. It uses Playwright for browser automation, Cucumber.js for writing tests in Gherkin syntax, and Allure for rich test reporting.

## Essential Commands

### Setup
```bash
npm install
npm run playwright:install
```

### Running Tests
```bash
npm test                              # Run all tests (parallel execution, default 2 workers)
npm run test:headed                   # Run tests with visible browser (1 worker)
HEADLESS=false npm test               # Run tests with visible browser (parallel)
npm run test:chrome                   # Run tests in Chrome only
npm run test:firefox                  # Run tests in Firefox only
npm run test:webkit                   # Run tests in Safari/WebKit only
```

### Smoke Testing
```bash
npm run test:smoke                    # Run only @smoke tagged scenarios
npm run test:smoke:report             # Run smoke tests across browser/viewport matrix with Allure report
```

The smoke test suite runs tests across a matrix of:
- Browsers: Chrome (chromium), Safari (webkit)
- Viewports: Desktop (1920x1080), Mobile (375x667)
- Execution: Sequential (4 combinations total)

### Allure Reports
```bash
npm run test:report                   # Run tests and generate Allure report
npm run test:headed:report            # Run tests with visible browser and generate report
npm run allure:serve                  # Run tests and open live Allure report
npm run allure:open                   # Open existing Allure report
npm run allure:generate               # Generate Allure report from existing results
npm run allure:clean                  # Clean Allure results and reports
npm run open:report                   # Alias for allure:open
```

**Report locations:**
- Allure results: `allure-results/` (JSON data)
- Allure report: `allure-report/index.html` (HTML visualization)

### Environment Variables
- `BROWSER`: Browser to use (chromium, firefox, webkit) - default: chromium
- `HEADLESS`: Run headless (true/false) - default: true
- `VIDEO`: Record video (set any value to enable)
- `VIEWPORT_WIDTH`: Viewport width in pixels - default: 1920
- `VIEWPORT_HEIGHT`: Viewport height in pixels - default: 1080

Example:
```bash
BROWSER=firefox HEADLESS=false VIEWPORT_WIDTH=375 VIEWPORT_HEIGHT=667 npm test
```

## Architecture

### BDD Structure
- **Feature Files** (`features/*.feature`): Written in Gherkin syntax (Given/When/Then)
- **Step Definitions** (`features/step_definitions/*.ts`): TypeScript implementations of Gherkin steps
- **Support Files** (`features/support/`): Hooks and World setup

### Playwright Integration
The framework uses a custom Cucumber World that wraps Playwright's Browser, BrowserContext, and Page objects. Each scenario gets its own isolated browser instance.

#### CustomWorld (`features/support/world.ts`)
- Extends Cucumber's World class
- Provides `browser`, `context`, and `page` properties
- All step definitions use `this: CustomWorld` to access Playwright APIs

#### Hooks (`features/support/hooks.ts`)
- **Before**: Launches browser, creates context with viewport configuration, initializes page
- **After**: Takes screenshot on failure (attached to Allure), closes page/context/browser
- Browser type is determined by `BROWSER` environment variable
- Viewport can be configured via `VIEWPORT_WIDTH` and `VIEWPORT_HEIGHT`
- Mobile viewports (<768px) automatically set mobile user agent and touch support

### Configuration Files
- **cucumber.js**: Cucumber configuration with Allure reporting
  - Default profile: 2 parallel workers, `allure-cucumberjs:reports/allure-results`
  - Smoke profile: 1 worker, @smoke tags only
  - Allure format automatically collects test results, screenshots, and metadata
- **playwright.config.ts**: Playwright timeouts, screenshot/video settings, base URL
- **smoke-test.config.js**: Defines browser/viewport matrix for smoke testing
- **run-smoke-tests.js**: Orchestrates smoke tests across multiple browser/viewport combinations

### Allure Reporting
The framework uses `allure-cucumberjs` adapter to automatically generate rich HTML reports:

**What Allure captures:**
- Test execution results (passed/failed/skipped)
- Step-by-step execution details
- Screenshots on failure (automatically attached)
- Execution time and history
- Test categories and tags
- Environment information

**Workflow:**
1. Run tests → Allure results saved to `allure-results/`
2. Generate report → `npm run allure:generate` creates HTML in `allure-report/`
3. View report → `npm run allure:open` opens in browser

**Smoke test integration:**
- `run-smoke-tests.js` runs tests sequentially for each browser/viewport combination
- All results accumulate in `allure-results/`
- Final Allure report includes all combinations with full traceability

### Test Organization
Step definitions are organized by feature area:
- `zooplus-steps.ts`: Homepage and general navigation
- `search-steps.ts`: Search functionality
- `browsing-steps.ts`: Category browsing
- `shopping-cart-steps.ts`: Cart operations

All step definitions include the `handleCookieConsent` helper pattern to dismiss cookie banners before interactions.

### Key Patterns

#### Step Definition Pattern
```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Given('I am on the homepage', async function (this: CustomWorld) {
  await this.page.goto('https://www.zooplus.de/');
  await this.page.waitForLoadState('networkidle');
});
```

#### Cookie Consent Handling
Each step definition file includes a helper function to handle cookie consent popups:
```typescript
async function handleCookieConsent(world: CustomWorld) {
  try {
    const acceptButton = world.page.locator('#onetrust-accept-btn-handler, [data-testid="cookie-accept"]');
    await acceptButton.click({ timeout: 5000 });
    await world.page.waitForTimeout(1000);
  } catch (error) {
    // Continue if banner doesn't appear
  }
}
```

#### Resilient Selectors
Tests use multiple fallback selectors to handle dynamic UI:
```typescript
const productSelectors = [
  '[data-zta="ProductCard"]',
  'article[data-zta*="product"]',
  '.product',
  'a[href*="/shop/"]'
];
```

#### Screenshot Attachments
Screenshots are automatically attached to Allure reports on test failures via the After hook:
```typescript
After(async function (this: CustomWorld, { pickle, result }) {
  if (result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    this.attach(screenshot, 'image/png'); // Automatically appears in Allure
  }
});
```

## Development Workflow

### Adding New Tests
1. Create or update `.feature` file in `features/` directory
2. Run tests to get snippet suggestions for missing step definitions
3. Implement step definitions in appropriate `*-steps.ts` file
4. Use `this: CustomWorld` to access Playwright's `page` object
5. Tag smoke tests with `@smoke`
6. Run `npm run test:report` to verify and see results in Allure

### Debugging
- Use `HEADLESS=false npm test` to see browser during test execution
- Check Allure report for screenshots and step-by-step execution details
- Use `npm run allure:serve` for quick feedback loop during development
- Videos are saved to `reports/videos/` when `VIDEO` env var is set

### Testing Across Browsers/Viewports
- Use environment variables for quick single-browser testing
- Use smoke test suite for comprehensive cross-browser/viewport validation
- Smoke tests run sequentially to avoid resource contention
- All smoke test results are consolidated in a single Allure report

### Working with Allure Reports
- Reports show historical trends if you generate them multiple times
- Use categories and tags to organize test results
- Allure provides detailed timeline and graphs
- Screenshots are clickable and show full context

## Notes
- Tests target German market site (zooplus.de) with German language UI
- Default timeout is 60 seconds per scenario
- Parallel execution is enabled by default (2 workers) but can be disabled for debugging
- Browser instances are created per scenario for complete isolation
- All TypeScript is compiled on-the-fly via ts-node
- Allure reports are not committed to git (add to .gitignore if not already)
