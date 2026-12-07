import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

/**
 * ORIGINAL SYMPTOM: "Passes even if sorting is broken"
 *
 * WHAT WAS WRONG: the test only asserted `prices.length > 0` - i.e. that
 * items exist on the page. It never checked the ORDER, so a broken sort
 * passed unnoticed.
 *
 * THE FIX: parse the prices and assert each price is <= the next one.
 */
test('sort by price low to high', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.sortBy('lohi');

  const prices = await inventoryPage.getPrices();
  expect(prices.length).toBeGreaterThan(0); // sanity check, kept
  for (let i = 0; i < prices.length - 1; i++) {
    expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]); // real order check
  }
});
