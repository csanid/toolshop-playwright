import { expect, test } from '@playwright/test';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.describe('Product API delete', () => {
  let token: string;
  let productId: string;

  test.beforeEach(async ({ request }) => {
    token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);

    const productData: ProductData = buildProductData({
      category_id: categories[0].id,
      brand_id: brands[0].id,
      product_image_id: images[0].id,
      price: 9.5,
    });

    const created = await createProduct(request, token, productData);
    productId = created.id;
  });

  test.afterEach(async ({ request }) => {
    await deleteProduct(request, token, productId);
  });

  test('DELETE /products/{id} deletes the product and returns 204', async ({ request }) => {
    const response = await request.delete(`${API_BASE_URL}/products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const getResponse = await request.get(`${API_BASE_URL}/products/${productId}`);
    expect(getResponse.status()).toBe(404);
  });

  // DELETE is the one product endpoint actually gated behind role:admin at the controller level (create/update aren't)
  test('DELETE /products/{id} without a token returns 401 and leaves the product intact', async ({ request }) => {
    const response = await request.delete(`${API_BASE_URL}/products/${productId}`);
    expect(response.status()).toBe(401);

    const getResponse = await request.get(`${API_BASE_URL}/products/${productId}`);
    expect(getResponse.status()).toBe(200);
  });


});
