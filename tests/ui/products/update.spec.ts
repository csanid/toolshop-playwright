import { expect, test } from '@playwright/test';
import { AdminProductsPage } from '../../../pages/AdminProductsPage';
import { StorefrontPage } from '../../../pages/StorefrontPage';
import { ADMIN_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages, Product } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS } from '../../../helpers/api/apiClient';

test.use({ storageState: ADMIN_STORAGE_STATE });

test.describe('Admin product update', () => {
  let token: string;
  let product: Product;
  let updatedName: string;
  let brandId: string;
  let categoryId: string;
  let productImageId: string;
  const updatedPrice = '45.50';

  test.beforeEach(async ({ request }) => {
    token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);
    brandId = brands[0].id;
    categoryId = categories[0].id;
    productImageId = images[0].id;

    const productData: ProductData = buildProductData({
      category_id: categoryId,
      brand_id: brandId,
      product_image_id: productImageId,
      price: 12.0,
    });

    product = await createProduct(request, token, productData);
    updatedName = `${product.name}_UPDATED`;
  });

  test.afterEach(async ({ request }) => {
    await deleteProduct(request, token, product.id);
  });

  test('admin can update a product name and price', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);
    await adminProducts.updateNameAndPrice(product.id, product.name, updatedName, updatedPrice, {
      brandId,
      categoryId,
      productImageId,
    });
    await expect(adminProducts.successAlert).toBeVisible();

    await adminProducts.goto();
    await adminProducts.search(updatedName);

    // Verify updated product is displayed correctly in admin list
    const row = adminProducts.rowByName(updatedName);
    await expect(adminProducts.nameCell(row)).toHaveText(updatedName);
    await expect(adminProducts.priceCell(row)).toContainText(updatedPrice);

    // Verify updated product is displayed correctly in storefront
    const storefront = new StorefrontPage(page);
    await storefront.goto();
    await storefront.search(updatedName);

    const card = storefront.productCards.filter({ hasText: updatedName });
    await expect(card).toHaveCount(1);
    await expect(card.getByTestId('product-name')).toHaveText(updatedName);
    await expect(card.getByTestId('product-price')).toContainText(updatedPrice);
  });
});
