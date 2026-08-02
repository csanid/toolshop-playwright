import { expect, test } from '@playwright/test';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { deleteProduct, getBrands, getCategories, getImages } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.describe('Product API create', () => {
  let token: string;
  let productData: ProductData;
  let createdProductId: string | undefined;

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
      price: 33.5,
    });

    createdProductId = undefined;
  });

  test.afterEach(async ({ request }) => {
    if (!createdProductId) return;
    await deleteProduct(request, token, createdProductId);
  });

  test('POST /products creates a product and returns 201 with the created resource', async ({ request }) => {
    const response = await request.post(`${API_BASE_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` },
      data: productData,
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    createdProductId = body.id;

    expect(body.id).toBeTruthy();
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
