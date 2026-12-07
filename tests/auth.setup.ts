import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

/**
 * Setup project: authenticates once as standard_user and stores the session
 * so every UI test starts already logged in via storageState (fast + stable).
 */
const authFile = 'playwright/.auth/standard_user.json';

setup('authenticate as standard_user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/.*inventory.html/);
  await page.context().storageState({ path: authFile });
});
