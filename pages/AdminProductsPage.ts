import { expect, Locator, Page } from '@playwright/test';

export interface ProductFormData {
  name: string;
  description: string;
  stock: string;
  price: string;
  isLocationOffer?: boolean;
  isRental?: boolean;
  co2Rating?: 'A' | 'B' | 'C' | 'D' | 'E';
  brandId?: string;
  categoryId?: string;
  productImageId?: string;
}

export class AdminProductsPage {
  readonly page: Page;

  // Product list
  readonly pageTitle: Locator;
  readonly addProductButton: Locator;
  readonly searchQueryInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;

  // Add/edit form
  readonly nameInput: Locator;
  readonly descriptionInput: Locator;
  readonly stockInput: Locator;
  readonly priceInput: Locator;
  readonly locationOfferCheckbox: Locator;
  readonly rentalCheckbox: Locator;
  readonly co2RatingSelect: Locator;
  readonly brandSelect: Locator;
  readonly categorySelect: Locator;
  readonly productImageSelect: Locator;
  readonly submitButton: Locator;
  readonly backLink: Locator;

  constructor(page: Page) {
    this.page = page;

    this.pageTitle = page.getByTestId('page-title');
    this.addProductButton = page.getByTestId('product-add');
    this.searchQueryInput = page.getByTestId('product-search-query');
    this.searchSubmitButton = page.getByTestId('product-search-submit');
    this.searchResetButton = page.getByTestId('product-search-reset');

    this.nameInput = page.getByTestId('name');
    this.descriptionInput = page.getByTestId('description');
    this.stockInput = page.getByTestId('stock');
    this.priceInput = page.getByTestId('price');
    this.locationOfferCheckbox = page.getByTestId('location-offer');
    this.rentalCheckbox = page.getByTestId('rental');
    this.co2RatingSelect = page.getByTestId('co2-rating');
    this.brandSelect = page.getByTestId('brand-id');
    this.categorySelect = page.getByTestId('category-id');
    this.productImageSelect = page.getByTestId('product-image-id');
    this.submitButton = page.getByTestId('product-submit');
    this.backLink = page.getByTestId('back');
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin/products');
    await this.pageTitle.waitFor({ state: 'visible' });
  }

  async gotoAdd(): Promise<void> {
    await this.page.goto('/admin/products/add');
    await this.pageTitle.waitFor({ state: 'visible' });
  }

  async gotoEdit(productId: string): Promise<void> {
    await this.page.goto(`/admin/products/edit/${productId}`);
    await this.pageTitle.waitFor({ state: 'visible' });
  }

  async search(query: string): Promise<void> {
    const responsePromise = this.page.waitForResponse(
      (resp) => resp.url().includes('/products/search') && resp.request().method() === 'GET'
    );
    await this.searchQueryInput.fill(query);
    await this.searchSubmitButton.click();
    await responsePromise;
  }

  rowFor(productId: string): Locator {
    return this.page.locator('tbody tr', { has: this.page.getByTestId(`product-edit-${productId}`) });
  }

  editButtonFor(productId: string): Locator {
    return this.page.getByTestId(`product-edit-${productId}`);
  }

  deleteButtonFor(productId: string): Locator {
    return this.page.getByTestId(`product-delete-${productId}`);
  }

  async fillProductForm(data: ProductFormData): Promise<void> {
    await this.nameInput.fill(data.name);
    await this.descriptionInput.fill(data.description);
    await this.stockInput.fill(data.stock);
    await this.priceInput.fill(data.price);

    if (data.isLocationOffer !== undefined) {
      await this.locationOfferCheckbox.setChecked(data.isLocationOffer);
    }
    if (data.isRental !== undefined) {
      await this.rentalCheckbox.setChecked(data.isRental);
    }
    if (data.co2Rating) {
      await this.co2RatingSelect.selectOption(data.co2Rating);
    }
    if (data.brandId) {
      await this.waitForOption(this.brandSelect, data.brandId);
      await this.brandSelect.selectOption(data.brandId);
    }
    if (data.categoryId) {
      await this.waitForOption(this.categorySelect, data.categoryId);
      await this.categorySelect.selectOption(data.categoryId);
    }
    if (data.productImageId) {
      await this.waitForOption(this.productImageSelect, data.productImageId);
      await this.productImageSelect.selectOption(data.productImageId);
    }
  }

  // As brand/category/image options load via independent, uncoordinated API calls, the target <option> may not exist
  // in the DOM yet when the form is first filled. Playwright's own selectOption() retries internally, but only for
  // actionTimeout (10s). For better reliability, this method waits for the specific option to attach first.
  private async waitForOption(select: Locator, value: string): Promise<void> {
    await select.locator(`option[value="${value}"]`).waitFor({ state: 'attached' });
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  // The admin table has no data-test attributes on its <td> cells, so rows are located by their rendered text and
  // cells by column position (Id, Name, Stock, Price, Actions).
  rowByName(name: string): Locator {
    return this.page.locator('tbody tr', { hasText: name });
  }

  nameCell(row: Locator): Locator {
    return row.locator('td').nth(1);
  }

  priceCell(row: Locator): Locator {
    return row.locator('td').nth(3);
  }

  editLink(row: Locator): Locator {
    return row.getByTestId(/^product-edit-/);
  }

  deleteButton(row: Locator): Locator {
    return row.getByTestId(/^product-delete-/);
  }

  // The add/edit form has no data-test on its success banner, so it's matched by its literal text.
  get successAlert(): Locator {
    return this.page.getByText('Product saved!');
  }

  // Client-side required-field errors and the backend validation error banner both render as plain text with no
  // data-test, so this matches on the exact message.
  fieldError(message: string): Locator {
    return this.page.getByText(message, { exact: true });
  }

  async createProduct(data: ProductFormData): Promise<void> {
    await this.gotoAdd();
    await this.fillProductForm(data);

    const responsePromise = this.page.waitForResponse(
      (resp) => resp.url().endsWith('/products') && resp.request().method() === 'POST'
    );
    await this.submit();
    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Product creation failed: ${response.status()} ${await response.text()}`);
    }
  }

  // Creating via the UI doesn't return/redirect with the new product's id, so it's resolved afterward by searching the
  // list for the unique, timestamped name.
  async getProductIdByName(name: string): Promise<string> {
    await this.goto();
    await this.search(name);
    const row = this.rowByName(name);
    await row.waitFor({ state: 'visible' });
    const testId = await this.editLink(row).getAttribute('data-test');
    return testId!.replace('product-edit-', '');
  }

  // Waits for the edit form to be populated with the known current name before editing, since the product data is
  // patched into the form asynchronously after navigation.
  // knownSelects works around a real bug in the app under test: the edit form calls form.patchValue(product) before the
  // Brand/Category/Image <option> lists (loaded via separate, independent API calls) have necessarily finished loading.
  // When that happens, the native <select> is left permanently stuck unselected, even once the matching <option>
  // appears, with no visible error, silently blocking submit on a "required" validation failure. This bug was also
  // verified during manual testing.
  async updateNameAndPrice(
    productId: string,
    currentName: string,
    newName: string,
    newPrice: string,
    knownSelects: { brandId: string; categoryId: string; productImageId: string }
  ): Promise<void> {
    await this.gotoEdit(productId);
    // Exceptional assertion maintained here as it's the most direct way of verifying the form has been populated with
    // the correct product data before editing.
    await expect(this.nameInput).toHaveValue(currentName);
    await this.nameInput.fill(newName);
    await this.priceInput.fill(newPrice);

    // Products seeded via the API have no stock value, but the form requires one for non-rental products: without this,
    // submit has no effect on a "Quantity is required" validation error.
    if (!(await this.stockInput.inputValue())) {
      await this.stockInput.fill('10');
    }

    if (!(await this.brandSelect.inputValue())) {
      await this.brandSelect.selectOption(knownSelects.brandId);
    }
    if (!(await this.categorySelect.inputValue())) {
      await this.categorySelect.selectOption(knownSelects.categoryId);
    }
    if (!(await this.productImageSelect.inputValue())) {
      await this.productImageSelect.selectOption(knownSelects.productImageId);
    }

    const responsePromise = this.page.waitForResponse(
      (resp) => resp.url().includes('/products/') && resp.request().method() === 'PUT'
    );
    await this.submit();
    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Product update failed: ${response.status()} ${await response.text()}`);
    }
  }

  async deleteProductByName(name: string): Promise<void> {
    await this.goto();
    await this.search(name);
    const row = this.rowByName(name);
    // On success the list reloads via a separate GET /products (not /products/search), so this waits on the DELETE call
    // itself rather than reusing search()'s response matcher.
    const deleteResponsePromise = this.page.waitForResponse(
      (resp) => resp.request().method() === 'DELETE' && resp.url().includes('/products/')
    );
    await this.deleteButton(row).click();
    const response = await deleteResponsePromise;
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`Product deletion failed: ${response.status()}`);
    }
    await row.waitFor({ state: 'detached' });
  }
}
