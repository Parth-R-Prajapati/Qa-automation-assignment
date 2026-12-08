import { test, expect } from '../../fixtures/fixtures';

test.describe('login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('successful login opens the products page', { tag: ['@smoke'] }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.expectLoaded();
  });

  test('locked out user sees an error and stays on the login page', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('wrong password shows an error', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.login('standard_user', 'wrong_password');
    await loginPage.expectError('Username and password do not match any user in this service');
  });

  test('empty username shows an error', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.login('', 'secret_sauce');
    await loginPage.expectError('Username is required');
  });
});
