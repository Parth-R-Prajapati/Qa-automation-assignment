import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

/**
 * Task 4 - automated reproduction of the confirmed exploratory findings.
 *
 * Both tests use test.fail(): they are EXPECTED to fail while the defects
 * exist, so the suite stays green. When the product team fixes the defect,
 * the test starts failing -> remove test.fail() and it becomes a regression test.
 */
test.describe('exploratory findings (problem_user)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'BUG-001: product images do not load for problem_user',
    { tag: ['@defect', '@regression'] },
    async ({ page }) => {
      test.fail(true, 'Known defect BUG-001: all product images are broken for problem_user.');

      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login('problem_user', 'secret_sauce');

      const inventoryPage = new InventoryPage(page);
      await inventoryPage.expectLoaded();

      // every product image should be fully loaded (naturalWidth > 0)
      const brokenCount = await page
        .locator('img.inventory_item_img')
        .evaluateAll(
          (imgs) => imgs.filter((img) => (img as HTMLImageElement).naturalWidth === 0).length,
        );
      expect(brokenCount).toBe(0);
    },
  );

  test(
    'BUG-002: adding Sauce Labs Fleece Jacket to cart does not work for problem_user',
    { tag: ['@defect', '@regression'] },
    async ({ page }) => {
      test.fail(true, 'Known defect BUG-002: fleece jacket add-to-cart button is broken for problem_user.');

      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login('problem_user', 'secret_sauce');

      const inventoryPage = new InventoryPage(page);
      await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
      await inventoryPage.expectCartBadge(1); // should be 1; defect keeps it at 0
    },
  );
});
