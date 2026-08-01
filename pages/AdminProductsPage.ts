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
    await expect(this.pageTitle).toBeVisible();
  }

  async gotoAdd(): Promise<void> {
    await this.page.goto('/admin/products/add');
    await expect(this.pageTitle).toBeVisible();
  }

  async gotoEdit(productId: string): Promise<void> {
    await this.page.goto(`/admin/products/edit/${productId}`);
    await expect(this.pageTitle).toBeVisible();
  }

  async search(query: string): Promise<void> {
    await this.searchQueryInput.fill(query);
    await this.searchSubmitButton.click();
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
      await this.brandSelect.selectOption(data.brandId);
    }
    if (data.categoryId) {
      await this.categorySelect.selectOption(data.categoryId);
    }
    if (data.productImageId) {
      await this.productImageSelect.selectOption(data.productImageId);
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
