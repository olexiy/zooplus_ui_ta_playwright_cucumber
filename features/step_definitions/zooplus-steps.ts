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
  await openMobileMenuIfNeeded(this);

  const searchSelectors = isMobileViewport()
    ? ['input[type="search"]', 'input[name="q"]', '[data-zta*="search"] input', 'input[placeholder*="suchen"]']
    : ['input[type="search"]', 'input[name="search"]', '[data-zta="searchBoxInput"]', 'input[name="q"]'];

  let searchBox = null;
  for (const selector of searchSelectors) {
    const locator = this.page.locator(selector);
    if (await locator.count() > 0) {
      searchBox = locator.first();
      break;
    }
  }

  if (!searchBox) {
    throw new Error('Search box not found');
  }

  await expect(searchBox).toBeVisible({ timeout: 10000 });
});

When('I search for {string}', async function (this: CustomWorld, searchTerm: string) {
  // Open mobile menu if on mobile
  await openMobileMenuIfNeeded(this);

  // Find search box with different selectors for mobile/desktop
  const searchSelectors = isMobileViewport()
    ? ['input[type="search"]', 'input[name="q"]', '[data-zta*="search"] input', 'input[placeholder*="suchen"]']
    : ['input[type="search"]', 'input[name="search"]', '[data-zta="searchBoxInput"]', 'input[name="q"]'];

  let searchBox = null;
  for (const selector of searchSelectors) {
    const locator = this.page.locator(selector);
    const count = await locator.count();
    if (count > 0) {
      // On mobile, there might be multiple search inputs (hidden desktop one and visible mobile one)
      // Try to find the visible one
      for (let i = 0; i < count; i++) {
        const element = locator.nth(i);
        if (await element.isVisible()) {
          searchBox = element;
          break;
        }
      }
      if (searchBox) break;
    }
  }

  if (!searchBox) {
    throw new Error('Search box not found');
  }

  await searchBox.fill(searchTerm);

  // Try to find and click search button or press Enter
  const searchButton = this.page.locator('button[type="submit"], [data-zta="searchBoxButton"]').filter({ hasText: /suchen|search/i });
  if (await searchButton.count() > 0 && await searchButton.first().isVisible()) {
    await searchButton.first().click();
  } else {
    await searchBox.press('Enter');
  }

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

  // Look for main category links in header navigation
  const categorySelectors = isMobileViewport()
    ? ['nav a[href*="hunde"]', 'nav a[href*="katzen"]', 'a[href*="/shop/hunde"]', 'a[href*="/shop/katzen"]']
    : ['nav a', 'header a[href*="hunde"]', 'header a[href*="katzen"]'];

  let categoryLink = null;
  for (const selector of categorySelectors) {
    const locator = this.page.locator(selector);
    const count = await locator.count();
    if (count > 0) {
      // Find first visible link
      for (let i = 0; i < Math.min(count, 10); i++) {
        const element = locator.nth(i);
        if (await element.isVisible()) {
          categoryLink = element;
          break;
        }
      }
      if (categoryLink) break;
    }
  }

  if (!categoryLink) {
    throw new Error('Category link not found');
  }

  await expect(categoryLink).toBeVisible({ timeout: 10000 });
});

Then('category options should be displayed', async function (this: CustomWorld) {
  // Verify category links are present in navigation
  const categories = this.page.locator('nav a, header a');
  const count = await categories.count();
  expect(count).toBeGreaterThan(0);
});
