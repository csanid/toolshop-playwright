import { expect, test } from '@playwright/test';
import { AdminDashboardPage } from '../../../pages/AdminDashboardPage';
import { ADMIN_STORAGE_STATE } from '../../../auth/storageStates';

test.use({ storageState: ADMIN_STORAGE_STATE });

// Deliberately minimal: this is a light existence check for the two key admin dashboard sections, so that the test has
// no dependency on seed data.
test('admin dashboard displays the sales chart and latest orders sections', async ({ page }) => {
  const dashboard = new AdminDashboardPage(page);
  await dashboard.goto();

  await expect(dashboard.pageTitle).toHaveText('Sales over the years');
  await expect(dashboard.salesChart).toBeVisible();
  await expect(dashboard.latestOrdersHeading).toBeVisible();
});
