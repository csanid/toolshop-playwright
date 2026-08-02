import { expect, test } from '@playwright/test';
import { StorefrontPage } from '../../../pages/StorefrontPage';
import { CartPage } from '../../../pages/CartPage';
import { CUSTOMER_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { deleteProduct, getBrands, getCategories, getImages, Product } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.use({ storageState: CUSTOMER_STORAGE_STATE });

test.describe('Customer cart', () => {
  let adminToken: string;
  let product: Product;

  test.beforeEach(async ({ request }) => {
    // Seed a product so that the test doesn't depend on pre-existing data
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
      price: 18.75,
    });

    // Seeded with an explicit stock, as the storefront's Add to Cart button is disabled unless the product is in stock
    // or a rental, and API-created products default to in_stock: false without one.
    const response = await request.post(`${API_BASE_URL}/products`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { ...productData, stock: 10 },
    });
    product = await response.json();
  });

  test.afterEach(async ({ request, page }) => {
    // Adding the product to the cart creates a DB reference to it, so the cart item has to be removed first. Cart
    // routes have no auth middleware at all (confirmed in CartController), so this needs no token, just the cart id,
    // which is only known via the page's own sessionStorage (CartService keys it there).
    const cartId = await page.evaluate(() => sessionStorage.getItem('cart_id'));
    if (cartId) {
      await request.delete(`${API_BASE_URL}/carts/${cartId}/product/${product.id}`);
    }

    await deleteProduct(request, adminToken, product.id);
  });

  test('customer can add a product to the cart', async ({ page }) => {
    const storefront = new StorefrontPage(page);
    await storefront.goto();
    await storefront.search(product.name);

    const card = storefront.productCards.filter({ hasText: product.name });
    await card.click();
    await expect(storefront.productDetailName).toHaveText(product.name);

    await storefront.addToCart();

    const cartPage = new CartPage(page);
    await cartPage.goto();

    await expect(cartPage.itemTitleFor(product.name)).toContainText(product.name);
    await expect(cartPage.quantityInputFor(product.name)).toHaveValue('1');
    await expect(cartPage.priceFor(product.name)).toContainText(product.price.toFixed(2));
  });
});
