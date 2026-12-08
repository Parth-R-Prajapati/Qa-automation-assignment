import { test, expect } from '../../fixtures/fixtures';

const PRODUCTS = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
];

async function addAllProducts(addToCart: (name: string) => Promise<void>): Promise<void> {
  for (const name of PRODUCTS) {
    await addToCart(name);
  }
}

test.describe('problem_user defects', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login('problem_user', 'secret_sauce');
    await inventoryPage.expectLoaded();
  });

  test('BUG-001: add to cart fails for some products', { tag: ['@defect', '@regression'] }, async ({ inventoryPage }) => {
    test.fail(true, 'BUG-001: add to cart does nothing for 3 of 6 products');

    await addAllProducts((name) => inventoryPage.addToCart(name));

    await inventoryPage.expectCartBadge(PRODUCTS.length);
  });

  test('BUG-002: every product shows the same image', { tag: ['@defect', '@regression'] }, async ({ inventoryPage }) => {
    test.fail(true, 'BUG-002: all products share one image');

    const sources = await inventoryPage.getImageSources();

    expect(sources).toHaveLength(PRODUCTS.length);
    expect(new Set(sources).size).toBe(PRODUCTS.length);
  });
});

test.describe('standard_user baseline for the same checks', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.expectLoaded();
  });

  test('add to cart works for every product', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await addAllProducts((name) => inventoryPage.addToCart(name));

    await inventoryPage.expectCartBadge(PRODUCTS.length);
  });

  test('every product has its own image', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    const sources = await inventoryPage.getImageSources();

    expect(sources).toHaveLength(PRODUCTS.length);
    expect(new Set(sources).size).toBe(PRODUCTS.length);
  });
});
