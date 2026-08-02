import { expect, test } from '@playwright/test';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.describe('Product API read', () => {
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
      price: 41.2,
    });

    const created = await createProduct(request, token, productData);
    productId = created.id;
  });

  test.afterEach(async ({ request }) => {
    await deleteProduct(request, token, productId);
  });

  test('GET /products/{id} returns 200 with the matching product', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/products/${productId}`);

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(productId);
    expect(body.name).toBe(productData.name);
    expect(body.description).toBe(productData.description);
    expect(body.price).toBe(productData.price);
    expect(body.is_location_offer).toBe(productData.is_location_offer);
    expect(body.is_rental).toBe(productData.is_rental);
    expect(body.category.id).toBe(productData.category_id);
    expect(body.brand.id).toBe(productData.brand_id);
    expect(body.product_image.id).toBe(productData.product_image_id);
  });
});
