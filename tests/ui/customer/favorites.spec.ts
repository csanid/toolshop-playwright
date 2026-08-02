import { expect, test } from '@playwright/test';
import { StorefrontPage } from '../../../pages/StorefrontPage';
import { FavoritesPage } from '../../../pages/FavoritesPage';
import { CUSTOMER_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages, Product } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL, CUSTOMER_CREDENTIALS } from '../../../helpers/api/apiClient';

test.use({ storageState: CUSTOMER_STORAGE_STATE });

test.describe('Customer favorites', () => {
  let adminToken: string;
  let product: Product;

  // Seed a product so that the test doesn't depend on pre-existing data
  test.beforeEach(async ({ request }) => {
    adminToken = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);

    const productData: ProductData = buildProductData({
      category_id: categories[0].id,
      brand_id: brands[0].id,
      product_image_id: images[0].id,
      price: 12.5,
    });

    product = await createProduct(request, adminToken, productData);
  });

  test.afterEach(async ({ request }) => {
    // Adding the product to favorites creates a DB reference to it, so deleting the product first fails with a 409. The
    // favorite has to be removed first; DELETE /favorites/{id} requires auth:users, so this uses a customer token.
    const customerToken = await getAuthToken(request, CUSTOMER_CREDENTIALS.email, CUSTOMER_CREDENTIALS.password);
    const favoritesResponse = await request.get(`${API_BASE_URL}/favorites`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const favorites: Array<{ id: string; product_id: string }> = await favoritesResponse.json();
    const match = favorites.find((favorite) => favorite.product_id === product.id);
    if (match) {
      await request.delete(`${API_BASE_URL}/favorites/${match.id}`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    }

    await deleteProduct(request, adminToken, product.id);
  });

  test('customer can add a product to favorites', async ({ page }) => {
    const storefront = new StorefrontPage(page);
    await storefront.goto();
    await storefront.search(product.name);

    const card = storefront.productCards.filter({ hasText: product.name });
    await card.click();
    await expect(storefront.productDetailName).toHaveText(product.name);

    await storefront.addToFavorites();

    const favoritesPage = new FavoritesPage(page);
    await favoritesPage.goto();

    await expect(favoritesPage.productNameFor(product.name)).toHaveText(product.name);
  });
});
