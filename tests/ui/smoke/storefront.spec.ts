import { expect, test } from '@playwright/test';
import { StorefrontPage } from '../../../pages/StorefrontPage';

test('storefront loads with the header logo and a populated product grid', async ({ page }) => {
  const storefront = new StorefrontPage(page);
  await storefront.goto();

  await expect(storefront.logo).toBeVisible();

  const productCount = await storefront.getProductCount();
  expect(productCount).toBeGreaterThan(0);

  await expect(storefront.productCards.first().getByTestId('product-name')).not.toBeEmpty();
  await expect(storefront.productCards.first().getByTestId('product-price')).toContainText('$');
});
