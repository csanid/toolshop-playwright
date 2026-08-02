import { expect, test } from '@playwright/test';
import { AdminProductsPage } from '../../../pages/AdminProductsPage';
import { StorefrontPage } from '../../../pages/StorefrontPage';
import { ADMIN_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, getBrands, getCategories, getImages, Product } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS } from '../../../helpers/api/apiClient';

test.use({ storageState: ADMIN_STORAGE_STATE });

test.describe('Admin product delete', () => {
  let product: Product;

  test.beforeEach(async ({ request }) => {
    // Create product via API
    const token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);

    const productData: ProductData = buildProductData({
      category_id: categories[0].id,
      brand_id: brands[0].id,
      product_image_id: images[0].id,
      price: 8.25,
    });

    product = await createProduct(request, token, productData);
  });

  test('admin can delete a product and it disappears from admin list and storefront', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);
    await adminProducts.deleteProductByName(product.name);
    await expect(adminProducts.rowByName(product.name)).toHaveCount(0);

    // The /products/search API sends Cache-Control: max-age=120, so the browser can otherwise serve back the stale
    // (pre-delete) response for this exact query, as the admin search above used the same query string while the
    // product still existed. Route interception bypasses the HTTP cache and forces a fresh request.
    await page.route('**/products/search**', (route) => route.continue());

    const storefront = new StorefrontPage(page);
    await storefront.goto();
    await storefront.search(product.name);

    await expect(storefront.productCards.filter({ hasText: product.name })).toHaveCount(0);
    await expect(storefront.noResults).toBeVisible();
  });
});
