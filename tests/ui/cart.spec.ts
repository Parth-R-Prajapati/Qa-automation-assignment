import { test, expect } from '../../fixtures/fixtures';

test.describe('cart', () => {
  test('adding a product shows badge count of 1', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.expectCartBadge(1);
  });

  test('add two products then remove one - badge and cart contents update', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await inventoryPage.expectCartBadge(2);

    await inventoryPage.removeFromInventory('Sauce Labs Bike Light');
    await inventoryPage.expectCartBadge(1);

    await inventoryPage.openCart();
    await cartPage.expectItemCount(1);
    expect(await cartPage.itemNames()).toEqual(['Sauce Labs Backpack']);
  });

  test('cart contents match what was added and removing from cart empties it', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Bolt T-Shirt');
    await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
    await inventoryPage.openCart();

    await cartPage.expectItemCount(2);
    const names = await cartPage.itemNames();
    expect(names).toContain('Sauce Labs Bolt T-Shirt');
    expect(names).toContain('Sauce Labs Fleece Jacket');

    await cartPage.removeItem('Sauce Labs Bolt T-Shirt');
    await cartPage.removeItem('Sauce Labs Fleece Jacket');
    await cartPage.expectItemCount(0);
    await inventoryPage.expectCartBadge(0);
  });

  test('cart survives a page refresh (state is server-side in the session)', { tag: ['@regression'] }, async ({ inventoryPage, page }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Onesie');
    await inventoryPage.expectCartBadge(1);

    await page.reload();
    await inventoryPage.expectCartBadge(1);
  });
});
