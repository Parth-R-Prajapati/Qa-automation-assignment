import { test, expect } from '../../fixtures/fixtures';

/**
 * Login tests start logged out by overriding the storageState
 * that the UI project normally provides.
 */
test.describe('login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('successful login lands on the inventory page', { tag: ['@smoke'] }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/.*inventory.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('locked_out_user sees an error and stays on login page', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).toHaveURL(/^(?!.*inventory).*$/); // still on saucedemo.com root
  });

  test('wrong password shows a validation error', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'wrong_password');
    await loginPage.expectError('Username and password do not match any user in this service');
  });
});
