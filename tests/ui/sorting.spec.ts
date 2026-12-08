import { test, expect } from '../../fixtures/fixtures';

test.describe('product sorting', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('price low to high', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    expect(prices).toHaveLength(6);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('price high to low', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.getPrices();
    expect(prices).toHaveLength(6);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('name A to Z', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('az');
    const names = await inventoryPage.getNames();
    expect(names).toHaveLength(6);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('name Z to A', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.getNames();
    expect(names).toHaveLength(6);
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });
});
