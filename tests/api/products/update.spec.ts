import { expect, test } from '@playwright/test';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.describe('Product API update', () => {
  let token: string;
  let productId: string;
  let productData: ProductData;

  test.beforeEach(async ({ request }) => {
    token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);

    productData = buildProductData({
      category_id: categories[0].id,
      brand_id: brands[0].id,
      product_image_id: images[0].id,
      price: 15.0,
    });

    const created = await createProduct(request, token, productData);
    productId = created.id;
  });

  test.afterEach(async ({ request }) => {
    await deleteProduct(request, token, productId);
  });

  test('PUT /products/{id} updates the product and returns 200', async ({ request }) => {
    const updatedData: ProductData = {
      ...productData,
      name: `${productData.name}_UPDATED`,
      price: 55.75,
    };

    const response = await request.put(`${API_BASE_URL}/products/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
      data: updatedData,
    });

    expect(response.status()).toBe(200);
    // The update endpoint's own response carries no product data, just a bare success flag
    expect(await response.json()).toEqual({ success: true });

    // Persistence is confirmed with a follow-up GET
    const getResponse = await request.get(`${API_BASE_URL}/products/${productId}`);
    expect(getResponse.status()).toBe(200);
    const body = await getResponse.json();
    expect(body.name).toBe(updatedData.name);
    expect(body.price).toBe(updatedData.price);
  });
});
