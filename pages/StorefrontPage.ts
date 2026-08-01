import { expect, Locator, Page } from '@playwright/test';

export class StorefrontPage {
  readonly page: Page;
  readonly logo: Locator;
  readonly productCards: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly searchReset: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.getByRole('link', { name: /Toolshop/i });
    this.productCards = page.getByTestId(/^product-\w+$/);
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchReset = page.getByTestId('search-reset');
    this.noResults = page.getByTestId('no-results');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    // Products load via an async API call, so a longer timeout may be needed for the first card to render
    await expect(this.productCards.first()).toBeVisible({ timeout: 15_000 });
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchSubmit.click();
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }
}
