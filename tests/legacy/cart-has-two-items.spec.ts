import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';

/**
 * ORIGINAL SYMPTOM: "Always passes, even if the cart is empty"
 *
 * WHAT WAS WRONG:
 * 1. The assertion `expect(items).toBeGreaterThanOrEqual(0)` is a tautology -
 *    a count can never be less than 0, so it passes even with an empty cart.
 * 2. `.cart_item` elements only exist on the CART page; the test never
 *    navigated to the cart, so it was counting elements on the inventory page.
 *
 * THE FIX: open the cart and assert the exact expected count with toHaveCount.
 */
test('cart has two items', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  const inventoryPage = new InventoryPage(page);
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await inventoryPage.addToCart('Sauce Labs Bike Light');

  await inventoryPage.openCart();
  await expect(page).toHaveURL(/.*cart.html/);

  const cartPage = new CartPage(page);
  await cartPage.expectItemCount(2); // exact count, on the cart page
});
