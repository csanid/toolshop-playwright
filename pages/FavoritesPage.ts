import { Locator, Page } from '@playwright/test';

export class FavoritesPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly noFavoritesMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('page-title');
    this.noFavoritesMessage = page.getByText(
      'There are no favorites yet. In order to add favorites, please go to the product listing and mark some products as your favorite.'
    );
  }

  async goto(): Promise<void> {
    const favoritesResponsePromise = this.page.waitForResponse(
      (resp) => resp.url().endsWith('/favorites') && resp.request().method() === 'GET'
    );
    await this.page.goto('/account/favorites');
    await favoritesResponsePromise;
  }

  // Cards use data-test="favorite-{favoriteId}" (the favorite record's own id, not the product id),   // so they're
  // matched by their rendered text instead.
  cardFor(productName: string): Locator {
    return this.page.locator('[data-test^="favorite-"]', { hasText: productName });
  }

  productNameFor(productName: string): Locator {
    return this.cardFor(productName).getByTestId('product-name');
  }
}
