import { test, expect } from '../../fixtures/fixtures';

test.describe('checkout', () => {
  test('complete checkout - item total, tax and total are correct', { tag: ['@smoke'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack'); // $29.99
    await inventoryPage.addToCart('Sauce Labs Bike Light'); // $9.99
    await inventoryPage.openCart();
    await cartPage.checkoutButton.click();

    await checkoutPage.fillInfo('Parth', 'Prajapati', '380015');
    await checkoutPage.continueButton.click();

    // Expected values computed from the actual item prices
    const expectedSubtotal = 29.99 + 9.99;          // 39.98
    const expectedTax = Math.round(expectedSubtotal * 0.08 * 100) / 100; // 3.20 (8%)
    const expectedTotal = expectedSubtotal + expectedTax;                // 43.18

    expect(await checkoutPage.money(checkoutPage.subtotalLabel)).toBeCloseTo(expectedSubtotal, 2);
    expect(await checkoutPage.money(checkoutPage.taxLabel)).toBeCloseTo(expectedTax, 2);
    expect(await checkoutPage.money(checkoutPage.totalLabel)).toBeCloseTo(expectedTotal, 2);

    await checkoutPage.finishButton.click();
    await checkoutPage.expectConfirmation();
  });

  test('checkout form validation - empty first name blocks checkout', { tag: ['@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkoutButton.click();

    await checkoutPage.continueButton.click(); // submit empty form
    await expect(checkoutPage.errorMessage).toContainText('Error: First Name is required');
  });

  test('checkout form validation - empty postal code blocks checkout', { tag: ['@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkoutButton.click();

    await checkoutPage.firstNameInput.fill('Parth');
    await checkoutPage.lastNameInput.fill('Prajapati');
    await checkoutPage.continueButton.click();
    await expect(checkoutPage.errorMessage).toContainText('Error: Postal Code is required');
  });

  test('cancel checkout returns to the cart with items intact', { tag: ['@regression'] }, async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkoutButton.click();

    await page.getByTestId('cancel').click();
    await expect(page).toHaveURL(/.*cart.html/);
    await cartPage.expectItemCount(1);
  });
});
