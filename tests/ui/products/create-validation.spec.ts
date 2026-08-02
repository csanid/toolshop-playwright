import { expect, test } from '@playwright/test';
import { AdminProductsPage, ProductFormData } from '../../../pages/AdminProductsPage';
import { ADMIN_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData } from '../../../fixtures/product.factory';
import { deleteProduct, getBrands, getCategories, getImages } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS, API_BASE_URL } from '../../../helpers/api/apiClient';

test.use({ storageState: ADMIN_STORAGE_STATE });

test.describe('Admin product create validation', () => {
  let baseFormData: ProductFormData;
  // Set by a test that used a name which could plausibly have been persisted, so the safety-net cleanup below can look
  // for it. None of these tests are expected to actually create a product.
  let attemptedName: string | undefined;

  test.beforeEach(async ({ request }) => {
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);

    const productData = buildProductData({
      category_id: categories[0].id,
      brand_id: brands[0].id,
      product_image_id: images[0].id,
      price: 19.99,
    });

    baseFormData = {
      name: productData.name,
      description: productData.description,
      stock: '10',
      price: productData.price.toString(),
      categoryId: categories[0].id,
      brandId: brands[0].id,
      productImageId: images[0].id,
    };

    attemptedName = undefined;
  });

  // Safety net: none of these tests are expected to create a product, but if the app under test ever regresses and one
  // of them somehow persists, this cleans it up so the suite stays re-runnable.
  test.afterEach(async ({ request }) => {
    if (!attemptedName) return;
    const token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const searchResponse = await request.get(`${API_BASE_URL}/products/search?q=${attemptedName}`);
    const { data } = await searchResponse.json();
    for (const product of data) {
      await deleteProduct(request, token, product.id);
    }
  });

  test('shows a validation error and does not create the product when name is left empty', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);

    const createRequests: string[] = [];
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().endsWith('/products')) {
        createRequests.push(req.url());
      }
    });

    await adminProducts.gotoAdd();
    await adminProducts.fillProductForm({ ...baseFormData, name: '' });
    await adminProducts.submit();

    // Client-side validator (Validators.required on `name`). The component's onSubmit() returns early on an invalid
    // form, so the create request is never sent.
    await expect(adminProducts.fieldError('Name is required')).toBeVisible();
    await expect(adminProducts.successAlert).not.toBeVisible();
    await expect(page).toHaveURL(/\/admin\/products\/add$/);
    expect(createRequests).toHaveLength(0);
  });

  test('shows a validation error and does not create the product when price is not a number', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);
    attemptedName = baseFormData.name;

    await adminProducts.gotoAdd();
    // The price field has no client-side numeric validator, just Validators.required, so a non-numeric value passes
    // client validation and is rejected by the backend instead.
    await adminProducts.fillProductForm({ ...baseFormData, price: 'abc' });
    await adminProducts.submit();

    await expect(adminProducts.fieldError('The price field must be a number.')).toBeVisible();
    await expect(adminProducts.successAlert).not.toBeVisible();

    await adminProducts.goto();
    await adminProducts.search(baseFormData.name);
    await expect(adminProducts.rowByName(baseFormData.name)).toHaveCount(0);
  });

  // brand_id, category_id and product_image_id are also Validators.required, but, unlike name, description, stock and
  // price, the template has no error block for any of them. Leaving one unselected fails validation completely
  // silently, with zero feedback shown to the user.
  test('silently blocks submission when no brand is selected', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);
    attemptedName = baseFormData.name;

    const formDataWithoutBrand: ProductFormData = {
      name: baseFormData.name,
      description: baseFormData.description,
      stock: baseFormData.stock,
      price: baseFormData.price,
      categoryId: baseFormData.categoryId,
      productImageId: baseFormData.productImageId,
    };

    const createRequests: string[] = [];
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().endsWith('/products')) {
        createRequests.push(req.url());
      }
    });

    await adminProducts.gotoAdd();
    await adminProducts.fillProductForm(formDataWithoutBrand);
    await adminProducts.submit();

    await expect(adminProducts.successAlert).not.toBeVisible();
    await expect(page).toHaveURL(/\/admin\/products\/add$/);
    expect(createRequests).toHaveLength(0);

    await adminProducts.goto();
    await adminProducts.search(baseFormData.name);
    await expect(adminProducts.rowByName(baseFormData.name)).toHaveCount(0);
  });
});
