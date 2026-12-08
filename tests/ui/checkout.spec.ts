import { test, expect } from '../../fixtures/fixtures';

const BACKPACK = { name: 'Sauce Labs Backpack', price: 29.99 };
const BIKE_LIGHT = { name: 'Sauce Labs Bike Light', price: 9.99 };
const TAX_RATE = 0.08;

test.describe('checkout', () => {
  test('order summary shows the correct item total, tax and total', { tag: ['@smoke'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(BACKPACK.name);
    await inventoryPage.addToCart(BIKE_LIGHT.name);
    await inventoryPage.openCart();
    await cartPage.startCheckout();

    await checkoutPage.fillInfo('Test', 'User', '380015');
    await checkoutPage.continueButton.click();

    const itemTotal = BACKPACK.price + BIKE_LIGHT.price;
    const tax = Math.round(itemTotal * TAX_RATE * 100) / 100;

    expect(await checkoutPage.getAmount(checkoutPage.subtotalLabel)).toBeCloseTo(itemTotal, 2);
    expect(await checkoutPage.getAmount(checkoutPage.taxLabel)).toBeCloseTo(tax, 2);
    expect(await checkoutPage.getAmount(checkoutPage.totalLabel)).toBeCloseTo(itemTotal + tax, 2);

    await checkoutPage.finishButton.click();
    await checkoutPage.expectConfirmation();
  });

  test.describe('form validation', () => {
    test.beforeEach(async ({ inventoryPage, cartPage }) => {
      await inventoryPage.goto();
      await inventoryPage.addToCart(BACKPACK.name);
      await inventoryPage.openCart();
      await cartPage.startCheckout();
    });

    test('first name is required', { tag: ['@regression'] }, async ({ checkoutPage }) => {
      await checkoutPage.continueButton.click();
      await expect(checkoutPage.errorMessage).toContainText('First Name is required');
    });

    test('last name is required', { tag: ['@regression'] }, async ({ checkoutPage }) => {
      await checkoutPage.firstNameInput.fill('Test');
      await checkoutPage.continueButton.click();
      await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
    });

    test('postal code is required', { tag: ['@regression'] }, async ({ checkoutPage }) => {
      await checkoutPage.firstNameInput.fill('Test');
      await checkoutPage.lastNameInput.fill('User');
      await checkoutPage.continueButton.click();
      await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
    });

    test('cancel returns to the cart with the item still in it', { tag: ['@regression'] }, async ({ page, cartPage, checkoutPage }) => {
      await checkoutPage.cancelButton.click();
      await expect(page).toHaveURL(/cart\.html/);
      await cartPage.expectItemCount(1);
    });
  });
});
