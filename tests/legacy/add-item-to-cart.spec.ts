import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

/**
 * ORIGINAL SYMPTOM: "Passes when run alone, fails when run with other tests
 * or in a different order"
 *
 * WHAT WAS WRONG:
 * 1. A module-level `cartCount` variable was shared across tests - order and
 *    parallelism changed its value, so the assertion compared against stale state.
 * 2. The XPath `//div[@class='inventory_list']/div[1]/div[3]/button` is brittle
 *    and depends on DOM position.
 *
 * THE FIX: remove shared state (badge expected value is computed inside the
 * test) and locate the button by its data-test id, which is stable.
 */
test('add item to cart', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await inventoryPage.expectCartBadge(1); // web-first, no shared variable
});
