import { expect, test } from '@playwright/test';
import { AdminProductsPage } from '../../../pages/AdminProductsPage';
import { StorefrontPage } from '../../../pages/StorefrontPage';
import { ADMIN_STORAGE_STATE } from '../../../auth/storageStates';
import { buildProductData, ProductData } from '../../../fixtures/product.factory';
import { createProduct, deleteProduct, getBrands, getCategories, getImages, Product } from '../../../helpers/api/products';
import { getAuthToken } from '../../../helpers/api/auth';
import { ADMIN_CREDENTIALS } from '../../../helpers/api/apiClient';

test.use({ storageState: ADMIN_STORAGE_STATE });

test.describe('Admin product read', () => {
  let token: string;
  let product: Product;
  let categoryName: string;
  let brandName: string;

  test.beforeEach(async ({ request }) => {
    token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
    const [brands, categories, images] = await Promise.all([
      getBrands(request),
      getCategories(request),
      getImages(request),
    ]);
    const brand = brands[0];
    const category = categories[0];
    brandName = brand.name;
    categoryName = category.name;

    const productData: ProductData = buildProductData({
      category_id: category.id,
      brand_id: brand.id,
      product_image_id: images[0].id,
      price: 15.75,
    });

    product = await createProduct(request, token, productData);
  });

  test.afterEach(async ({ request }) => {
    await deleteProduct(request, token, product.id);
  });

  test('seeded product shows correctly in the admin list, storefront and details page', async ({ page }) => {

    // Admin list
    const adminProducts = new AdminProductsPage(page);
    await adminProducts.goto();
    await adminProducts.search(product.name);

    const row = adminProducts.rowByName(product.name);
    await expect(adminProducts.nameCell(row)).toHaveText(product.name);
    await expect(adminProducts.priceCell(row)).toContainText(product.price.toFixed(2));

    // Storefront
    const storefront = new StorefrontPage(page);
    await storefront.goto();
    await storefront.search(product.name);

    const card = storefront.productCards.filter({ hasText: product.name });
    await expect(card).toHaveCount(1);
    await expect(card.getByTestId('product-name')).toHaveText(product.name);
    await expect(card.getByTestId('product-price')).toContainText(product.price.toFixed(2));

    // Details page
    await card.click();
    await expect(storefront.productDetailName).toHaveText(product.name);
    await expect(storefront.productDescription).toHaveText(product.description);
    await expect(storefront.unitPrice).toHaveText(product.price.toFixed(2));
    await expect(storefront.categoryBadge).toHaveText(categoryName);
    await expect(storefront.brandBadge).toHaveText(brandName);
  });
});
