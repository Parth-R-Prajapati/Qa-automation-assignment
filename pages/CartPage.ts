import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Page object for the SauceDemo cart page.
 * The cart page still uses CSS classes (.cart_item) rather than data-test
 * attributes, so classes are used here deliberately (documented in README).
 */
export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly checkoutButton: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.locator('.cart_item');
    this.checkoutButton = page.getByTestId('checkout');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  async itemNames(): Promise<string[]> {
    return this.items.locator('.inventory_item_name').allTextContents();
  }

  async removeItem(productName: string): Promise<void> {
    await this.page
      .getByTestId(`remove-${productName.toLowerCase().replaceAll(' ', '-')}`)
      .click();
  }

  async expectItemCount(count: number): Promise<void> {
    await expect(this.items).toHaveCount(count);
  }
}
