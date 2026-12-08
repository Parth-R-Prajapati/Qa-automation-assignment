import { test, expect } from '../../fixtures/fixtures';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';
const BOLT_SHIRT = 'Sauce Labs Bolt T-Shirt';

test.describe('cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('adding a product shows 1 in the cart badge', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.expectCartBadge(1);
  });

  test('removing a product updates the badge', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await inventoryPage.expectCartBadge(2);

    await inventoryPage.removeFromCart(BIKE_LIGHT);
    await inventoryPage.expectCartBadge(1);
  });

  test('cart page lists the added products', { tag: ['@smoke'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BOLT_SHIRT);
    await inventoryPage.openCart();

    await cartPage.expectItemCount(2);
    expect(await cartPage.getItemNames()).toEqual([BACKPACK, BOLT_SHIRT]);
  });

  test('removing every product empties the cart', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BOLT_SHIRT);
    await inventoryPage.openCart();

    await cartPage.removeItem(BACKPACK);
    await cartPage.removeItem(BOLT_SHIRT);
    await cartPage.expectItemCount(0);
    await inventoryPage.expectCartBadge(0);
  });

  test('cart keeps its items after a page reload', { tag: ['@regression'] }, async ({ page, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await inventoryPage.openCart();

    await page.reload();

    await cartPage.expectItemCount(2);
    expect(await cartPage.getItemNames()).toEqual([BACKPACK, BIKE_LIGHT]);
  });
});
