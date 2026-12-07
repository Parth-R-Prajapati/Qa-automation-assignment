import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

/**
 * ORIGINAL SYMPTOM: "Fails intermittently, especially on slow connections"
 *
 * WHAT WAS WRONG:
 * 1. `page.fill(...)` calls were not awaited, so the click could fire before
 *    the fields were filled.
 * 2. `page.waitForTimeout(3000)` is a fixed wait: it slows the suite down and
 *    still races on connections slower than 3s.
 * 3. `expect(await locator.isVisible()).toBe(true)` is a one-off assertion
 *    that can run before the page finishes rendering.
 *
 * THE FIX: await every action, drop the fixed wait, and use Playwright
 * web-first assertions that auto-retry until the element is visible.
 */
test('login works', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.expectLoaded(); // web-first: auto-retries, no fixed wait
});
