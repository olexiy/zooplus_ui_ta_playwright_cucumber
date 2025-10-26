# Playwright + Cucumber BDD Test Automation for Zooplus.de

A robust, BDD-based test automation framework for testing the Zooplus.de e-commerce website using Playwright, Cucumber.js, and Allure reporting.

## 🚀 Features

- **BDD (Behavior-Driven Development)** with Gherkin syntax
- **Cross-browser testing** (Chrome, Firefox, Safari/WebKit)
- **Cross-viewport testing** (Desktop & Mobile)
- **Parallel execution** for faster feedback
- **Allure reporting** with rich visualizations
- **Smoke test suite** across browser/viewport matrix
- **Mobile-responsive** test support
- **Screenshot on failure** automatically attached to reports

## 📁 Project Structure

```
playwright_mcp_test/
├── features/
│   ├── step_definitions/      # Step implementations
│   │   ├── zooplus-steps.ts
│   │   ├── search-steps.ts
│   │   ├── browsing-steps.ts
│   │   └── shopping-cart-steps.ts
│   ├── support/
│   │   ├── hooks.ts           # Before/After hooks
│   │   ├── world.ts           # Custom World with Playwright
│   │   └── helpers.ts         # Shared helper functions
│   ├── zooplus-homepage.feature
│   ├── search.feature
│   ├── browsing.feature
│   └── shopping-cart.feature
├── cucumber.js                # Cucumber configuration
├── playwright.config.ts       # Playwright configuration
├── run-smoke-tests.js         # Smoke test orchestrator
├── smoke-test.config.js       # Smoke test matrix configuration
├── CLAUDE.md                  # Project documentation for Claude Code
└── package.json

<system-reminder>
Background Bash 280061 (command: npm run allure:open) (status: running) Has new output available. You can check its output using the BashOutput tool.
</system-reminder>

<system-reminder>
Background Bash 6d576f (command: npm run allure:open) (status: running) Has new output available. You can check its output using the BashOutput tool.
</system-reminder>```

## 🛠️ Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd playwright_mcp_test
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npm run playwright:install
   ```

## 🧪 Running Tests

### Run All Tests (Parallel)
```bash
npm test
```
Default: 2 workers in parallel, headless mode

### Run Tests with Visible Browser
```bash
HEADLESS=false npm test          # Parallel execution
npm run test:headed              # Single worker, visible browser
```

### Run Tests by Browser
```bash
npm run test:chrome              # Chrome only
npm run test:firefox             # Firefox only
npm run test:webkit              # Safari/WebKit only
```

### Run Smoke Tests
```bash
npm run test:smoke               # Quick smoke test
npm run test:smoke:report        # Smoke tests with Allure report
```

**Smoke test matrix:**
- Browsers: Chrome (chromium), Safari (webkit)
- Viewports: Desktop (1920×1080), Mobile (375×667)
- Total: 4 combinations, executed sequentially

## 📊 Allure Reports

Generate professional test reports with rich visualizations:

### Quick Start
```bash
npm run test:report              # Run tests + generate report
npm run allure:open              # Open existing report
npm run allure:serve             # Run tests + open live report
```

### Report Features
- ✅ Overview dashboard with pass/fail statistics
- ✅ Test execution timeline
- ✅ Step-by-step scenario details
- ✅ **Screenshots automatically attached on failures**
- ✅ Test categories and tags
- ✅ Historical trends
- ✅ Graphs and charts

**Report location:** `allure-report/index.html`

For detailed reporting guide, see [BUSINESS_REPORT_GUIDE.md](./BUSINESS_REPORT_GUIDE.md)

## ⚙️ Environment Variables

Configure test execution with environment variables:

```bash
BROWSER=firefox          # Browser: chromium, firefox, webkit (default: chromium)
HEADLESS=false           # Run with visible browser (default: true)
VIDEO=true               # Record video (default: false)
VIEWPORT_WIDTH=375       # Viewport width in pixels (default: 1920)
VIEWPORT_HEIGHT=667      # Viewport height in pixels (default: 1080)
```

**Example:**
```bash
BROWSER=firefox HEADLESS=false VIEWPORT_WIDTH=375 VIEWPORT_HEIGHT=667 npm test
```

## 📝 Writing Tests

### Feature Files (Gherkin)
Create `.feature` files in `features/` directory:

```gherkin
Feature: Product Search
  As a customer
  I want to search for products
  So that I can quickly find what I need

  @smoke
  Scenario: Search for dog food
    Given I am on the Zooplus homepage
    When I search for "Hundefutter"
    Then search results should be displayed
```

### Step Definitions (TypeScript)
Implement steps in `features/step_definitions/`:

```typescript
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Given('I am on the Zooplus homepage', async function (this: CustomWorld) {
  await this.page.goto('https://www.zooplus.de/');
  await this.page.waitForLoadState('networkidle');
});
```

## 🎯 Test Coverage

Current automated scenarios:

**Homepage & Navigation** (3 scenarios)
- ✅ Homepage loads successfully
- ✅ Search box visibility
- ✅ Navigation menu displays

**Product Search** (3 scenarios)
- ✅ Search for products
- ✅ Search results display
- ✅ Search term highlighting

**Product Browsing** (1 scenario)
- ✅ Browse category (dogs)

**Shopping Cart** (1 scenario)
- ✅ Navigate to category

## 📈 CI/CD Integration

Allure has plugins for:
- Jenkins
- GitLab CI
- GitHub Actions
- CircleCI
- TeamCity

Example GitHub Actions workflow:
```yaml
- name: Run tests
  run: npm run test:report
- name: Publish Allure Report
  uses: simple-elly/allure-report-action@master
```

## 🔧 Configuration Files

### `cucumber.js`
- Parallel execution settings (workers)
- Report formats (Allure)
- Step definition paths
- Feature file patterns

### `playwright.config.ts`
- Browser launch options
- Timeout settings
- Screenshot/video configuration
- Base URL

### `smoke-test.config.js`
- Browser/viewport matrix
- Smoke test combinations
- Sequential execution settings

## 🐛 Troubleshooting

### Tests fail to start
- Run `npm install` to ensure dependencies
- Run `npm run playwright:install` for browsers

### Timeout errors
- Increase timeout in `playwright.config.ts`
- Check network connectivity
- Verify selectors

### Mobile tests failing
- Check viewport configuration
- Mobile elements may need different selectors
- Some elements hidden on mobile (hamburger menu)

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Cucumber.js Documentation](https://github.com/cucumber/cucumber-js)
- [Allure Documentation](https://docs.qameta.io/allure/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

## 📄 License

This project is for educational and testing purposes.

## 👨‍💻 Contributing

Contributions are welcome! Please follow these guidelines:
1. Write BDD scenarios in Gherkin
2. Implement step definitions in TypeScript
3. Add @smoke tag for critical scenarios
4. Ensure tests pass locally before pushing
5. Include Allure reports in PR description

## 🎓 Learning Resources

- See [CLAUDE.md](./CLAUDE.md) for detailed project documentation
- See [BUSINESS_REPORT_GUIDE.md](./BUSINESS_REPORT_GUIDE.md) for presenting test results

---

**Happy Testing! 🚀**
