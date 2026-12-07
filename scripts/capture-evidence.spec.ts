import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

/**
 * One-off helper to capture screenshot evidence for the bug reports.
 * Run:  npx playwright test scripts/capture-evidence.spec.ts
 * Screenshots are written to bugs/evidence/.
 */
test.describe.configure({ mode: 'serial' });

test('BUG-001 evidence: problem_user inventory shows broken images', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('problem_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory/);
  await page.screenshot({
    path: 'bugs/evidence/BUG-001-inventory-broken-images.png',
    fullPage: true,
  });
});

test('BUG-002 evidence: fleece jacket add-to-cart does nothing', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('problem_user', 'secret_sauce');
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
  await page.waitForTimeout(1000); // let any JS run; badge would appear here if it worked
  const badgeCount = await page.getByTestId('shopping-cart-badge').count();
  console.log(`Badge count after adding fleece jacket as problem_user: ${badgeCount}`);
  await page.screenshot({
    path: 'bugs/evidence/BUG-002-fleece-jacket.png',
    fullPage: true,
  });
});

test('PERF-001 evidence: performance_glitch_user login timing', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  const start = Date.now();
  await loginPage.login('performance_glitch_user', 'secret_sauce');
  await expect(page).toHaveURL(/inventory/);
  const elapsed = Date.now() - start;
  console.log(`performance_glitch_user reached inventory in ${elapsed} ms`);
  await page.screenshot({ path: 'bugs/evidence/PERF-001-slow-login.png' });
});
