import { Locator, Page } from '@playwright/test';

export class StorefrontPage {
  readonly page: Page;
  readonly logo: Locator;
  readonly productCards: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly searchReset: Locator;
  readonly noResults: Locator;

  // Product detail page (accessible by clicking a product card)
  readonly productDetailName: Locator;
  readonly productDescription: Locator;
  readonly unitPrice: Locator;
  readonly categoryBadge: Locator;
  readonly brandBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logo = page.getByRole('link', { name: /Toolshop/i });
    // Product ids are 26-char Crockford-base32 ULIDs (see CLAUDE.md). A looser \w+ pattern here would also match nested
    // elements like data-test="product-name"/"product-price"/"product-add", since those independently satisfy
    // `^product-\w+$` too. Matched case-insensitively: ids from seeded catalog data render uppercase, but ids for
    // products created during the test run render lowercase.
    this.productCards = page.getByTestId(/^product-[0-9A-Z]{26}$/i);
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchReset = page.getByTestId('search-reset');
    this.noResults = page.getByTestId('no-results');

    // The detail page's h1 also uses data-test="product-name", same as the card's h5: safe here since only one is on
    // screen at a time (card locators are always scoped via productCards).
    this.productDetailName = page.getByTestId('product-name');
    this.productDescription = page.getByTestId('product-description');
    this.unitPrice = page.getByTestId('unit-price');
    // No data-test on the category/brand badges; they're matched by their aria-label instead.
    this.categoryBadge = page.locator('[aria-label="category"]');
    this.brandBadge = page.locator('[aria-label="brand"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    // A wait, not an assertion -- see AdminProductsPage / README's "Page objects vs. tests" note.
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async search(query: string): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (resp) => resp.url().includes('/products/search') && resp.request().method() === 'GET'
    );
    await this.searchInput.fill(query);
    await this.searchSubmit.click();
    await responsePromise;
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }
}
