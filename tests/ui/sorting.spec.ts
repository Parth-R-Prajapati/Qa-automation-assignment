import { test, expect } from '../../fixtures/fixtures';

test.describe('product sorting', () => {
  test('sort by price low to high orders items correctly', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    expect(prices.length).toBeGreaterThan(0);
    // Assert the ACTUAL order: each price must be <= the next one
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  });

  test('sort by price high to low orders items correctly', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.getPrices();
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i + 1]);
    }
  });

  test('sort by name A to Z orders items alphabetically', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.sortBy('az');
    const names = await inventoryPage.getNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
