import { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Cart is step 1 of the checkout wizard, rendered by default at /checkout
  async goto(): Promise<void> {
    const cartResponsePromise = this.page.waitForResponse(
      (resp) => /\/carts\/[^/]+$/.test(resp.url()) && resp.request().method() === 'GET'
    );
    await this.page.goto('/checkout');
    await cartResponsePromise;
  }

  // Rows have no data-test, so they're matched by their rendered product title text
  rowFor(productName: string): Locator {
    return this.page.locator('tbody tr', { hasText: productName });
  }

  itemTitleFor(productName: string): Locator {
    return this.rowFor(productName).getByTestId('product-title');
  }

  quantityInputFor(productName: string): Locator {
    return this.rowFor(productName).getByTestId('product-quantity');
  }

  priceFor(productName: string): Locator {
    return this.rowFor(productName).getByTestId('product-price');
  }
}
