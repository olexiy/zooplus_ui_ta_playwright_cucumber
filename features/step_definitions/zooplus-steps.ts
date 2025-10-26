import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

setDefaultTimeout(60000);

// Helper function to detect if mobile viewport
function isMobileViewport(): boolean {
  const width = parseInt(process.env.VIEWPORT_WIDTH || '1920');
  return width < 768;
}

// Helper function to handle cookie consent
async function handleCookieConsent(world: CustomWorld) {
  try {
    // Wait for cookie banner and click accept button
    const acceptButton = world.page.locator('#onetrust-accept-btn-handler, [data-testid="cookie-accept"], button:has-text("Akzeptieren"), button:has-text("Accept")');
    await acceptButton.click({ timeout: 5000 });
    await world.page.waitForTimeout(1000); // Wait for banner to disappear
  } catch (error) {
    // Cookie banner might not appear or already accepted, continue
  }
}

// Helper function to open mobile menu if needed
async function openMobileMenuIfNeeded(world: CustomWorld) {
  if (isMobileViewport()) {
    try {
      // Try to find and click mobile menu button
      const mobileMenuSelectors = [
        'button[data-zta*="mobile-menu"]',
        'button[aria-label*="menu"]',
        'button[aria-label*="Menu"]',
        '[class*="hamburger"]',
        'button:has-text("☰")',
        '[data-zta*="burger"]'
      ];

      for (const selector of mobileMenuSelectors) {
        const menuButton = world.page.locator(selector);
        if (await menuButton.count() > 0 && await menuButton.isVisible()) {
          await menuButton.click();
          await world.page.waitForTimeout(500);
          return true;
        }
      }
    } catch (error) {
      // Mobile menu might not be needed or already open
    }
  }
  return false;
}

Given('I am on the Zooplus homepage', async function (this: CustomWorld) {
  await this.page.goto('https://www.zooplus.de/');
  await this.page.waitForLoadState('networkidle');
  await handleCookieConsent(this);
});

Then('the page title should contain {string}', async function (this: CustomWorld, expectedTitle: string) {
  const title = await this.page.title();
  expect(title.toLowerCase()).toContain(expectedTitle.toLowerCase());
});

Then('the search box should be visible', async function (this: CustomWorld) {
  // Use specific selector for mobile vs desktop
  const searchSelector = isMobileViewport()
    ? '#search_query_field_mobile'  // Mobile-specific search input
    : 'input[type="search"]';  // Desktop search input

  const searchBox = this.page.locator(searchSelector).first();
  await expect(searchBox).toBeVisible({ timeout: 10000 });
});

When('I search for {string}', async function (this: CustomWorld, searchTerm: string) {
  // Use specific selector for mobile vs desktop
  const searchSelector = isMobileViewport()
    ? '#search_query_field_mobile'  // Mobile-specific search input
    : 'input[type="search"]';  // Desktop search input

  const searchBox = this.page.locator(searchSelector).first();
  await searchBox.fill(searchTerm);
  await searchBox.press('Enter');
  await this.page.waitForLoadState('networkidle');
});

Then('search results should be displayed', async function (this: CustomWorld) {
  // Wait for search results to load - check for product cards or grid
  await this.page.waitForLoadState('networkidle');
  // Try multiple possible selectors for product cards
  const productSelectors = [
    '[data-zta="ProductCard"]',
    'article[data-zta*="product"]',
    'div[data-zta*="product"]',
    '.product',
    '[class*="product"]',
    'a[href*="/shop/"]'
  ];

  let foundProducts = false;
  for (const selector of productSelectors) {
    const count = await this.page.locator(selector).count();
    if (count > 0) {
      foundProducts = true;
      break;
    }
  }

  expect(foundProducts).toBe(true);
});

Then('the results should contain products', async function (this: CustomWorld) {
  // Check if product items are present using common selectors
  const productSelectors = [
    '[data-zta="ProductCard"]',
    'article[data-zta*="product"]',
    'div[data-zta*="product"]',
    '.product',
    '[class*="product"]',
    'a[href*="/shop/"]'
  ];

  let productCount = 0;
  for (const selector of productSelectors) {
    const count = await this.page.locator(selector).count();
    if (count > 0) {
      productCount = count;
      break;
    }
  }

  expect(productCount).toBeGreaterThan(0);
});

When('I click on the main navigation menu', async function (this: CustomWorld) {
  // Open mobile menu if on mobile
  await openMobileMenuIfNeeded(this);

  if (isMobileViewport()) {
    // On mobile, check that category buttons are visible after opening menu
    const categoryButton = this.page.locator('button:has-text("Hundefutter")').first();
    await expect(categoryButton).toBeVisible({ timeout: 10000 });
  } else {
    // On desktop, check for category links in header navigation
    const categoryLink = this.page.locator('nav a[href*="/shop/hunde"], nav a[href*="/shop/katzen"]').first();
    await expect(categoryLink).toBeVisible({ timeout: 10000 });
  }
});

Then('category options should be displayed', async function (this: CustomWorld) {
  if (isMobileViewport()) {
    // On mobile, verify category buttons are visible
    const categoryButtons = this.page.locator('button:has-text("Hundefutter"), button:has-text("Katzenfutter")');
    const count = await categoryButtons.count();
    expect(count).toBeGreaterThan(0);
  } else {
    // On desktop, verify category links are present in navigation
    const categories = this.page.locator('nav a, header a');
    const count = await categories.count();
    expect(count).toBeGreaterThan(0);
  }
});
