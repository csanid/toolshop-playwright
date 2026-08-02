import { expect, test } from '@playwright/test';
import { AdminProductsPage, ProductFormData } from '../../pages/AdminProductsPage';
import { ADMIN_STORAGE_STATE } from '../../auth/storageStates';
import { buildProductData, ProductData } from '../../fixtures/product.factory';
import { deleteProduct, getBrands, getCategories, getImages } from '../../helpers/api/products';
import { getAuthToken } from '../../helpers/api/auth';
import { ADMIN_CREDENTIALS } from '../../helpers/api/apiClient';

test.use({ storageState: ADMIN_STORAGE_STATE });

test.describe('Admin product create', () => {
  let productData: ProductData;
  let formData: ProductFormData;
  let categoryName: string;
  let brandName: string;
  let createdProductId: string | undefined;

  test.beforeEach(async ({ request }) => {
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);
    const brand = brands[0];
    const category = categories[0];
    const image = images[0];
    brandName = brand.name;
    categoryName = category.name;

    productData = buildProductData({
      category_id: category.id,
      brand_id: brand.id,
      product_image_id: image.id,
      price: 24.5,
    });

    formData = {
      name: productData.name,
      description: productData.description,
      stock: '10',
      price: productData.price.toString(),
      categoryId: category.id,
      brandId: brand.id,
      productImageId: image.id,
    };

    createdProductId = undefined;
  });

  test.afterEach(async ({ request }) => {
    // Delete created product after test has run
    if (!createdProductId) return;
    const token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    await deleteProduct(request, token, createdProductId);
  });

  test('admin can create a product', async ({ page }) => {
    const adminProducts = new AdminProductsPage(page);
    await adminProducts.createProduct(formData);
    await expect(adminProducts.successAlert).toBeVisible()

    createdProductId = await adminProducts.getProductIdByName(productData.name);

    // Created product is visible in admin list
    const row = adminProducts.rowByName(productData.name);
    await expect(adminProducts.nameCell(row)).toHaveText(productData.name);
    await expect(adminProducts.priceCell(row)).toContainText(productData.price.toFixed(2));
  });
});
