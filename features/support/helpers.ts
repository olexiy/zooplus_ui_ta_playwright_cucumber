import { CustomWorld } from './world';

/**
 * Helper function to detect if the current viewport is mobile
 * @returns true if viewport width is less than 768px
 */
export function isMobileViewport(): boolean {
  const width = parseInt(process.env.VIEWPORT_WIDTH || '1920');
  return width < 768;
}

/**
 * Helper function to handle cookie consent popups
 * Tries to find and click the accept button
 */
export async function handleCookieConsent(world: CustomWorld): Promise<void> {
  try {
    const acceptButton = world.page.locator(
      '#onetrust-accept-btn-handler, [data-testid="cookie-accept"], button:has-text("Akzeptieren"), button:has-text("Accept")'
    );
    await acceptButton.click({ timeout: 5000 });
    await world.page.waitForTimeout(1000);
  } catch (error) {
    // Cookie banner might not appear or already accepted
  }
}

/**
 * Helper function to open mobile menu if viewport is mobile
 * Searches for hamburger menu button and clicks it
 * @returns true if menu was opened, false otherwise
 */
export async function openMobileMenuIfNeeded(world: CustomWorld): Promise<boolean> {
  if (!isMobileViewport()) {
    return false;
  }

  try {
    // Try to find the mobile menu button using the exact selector found via Playwright MCP
    const mobileMenuButton = world.page.locator('button[aria-label="Menü"]');

    if (await mobileMenuButton.count() > 0 && await mobileMenuButton.isVisible()) {
      const isExpanded = await mobileMenuButton.getAttribute('aria-expanded');

      // Only click if menu is not already expanded
      if (isExpanded !== 'true') {
        await mobileMenuButton.click();
        await world.page.waitForTimeout(500);
      }
      return true;
    }
  } catch (error) {
    // Mobile menu might not be needed or already open
  }

  return false;
}
