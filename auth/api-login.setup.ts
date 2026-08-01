import { expect, test as setup } from '@playwright/test';
import { getAuthToken } from '../helpers/api/auth';
import { ADMIN_CREDENTIALS, CUSTOMER_CREDENTIALS } from '../helpers/api/apiClient';
import { ADMIN_STORAGE_STATE, CUSTOMER_STORAGE_STATE } from './storageStates';
import { seedAuthToken } from './tokenStorage';

// Authentication is set up at the API level, as authenticating via the UI can be slower and introduce flakiness
setup('authenticate as admin', async ({ page, request }) => {
  const token = await getAuthToken(request, ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);
  await seedAuthToken(page, token);

  await page.goto('/');
  await expect(page.getByTestId('nav-menu')).toBeVisible();
  await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});

setup('authenticate as customer', async ({ page, request }) => {
  const token = await getAuthToken(request, CUSTOMER_CREDENTIALS.email, CUSTOMER_CREDENTIALS.password);
  await seedAuthToken(page, token);

  await page.goto('/');
  await expect(page.getByTestId('nav-menu')).toBeVisible();
  await page.context().storageState({ path: CUSTOMER_STORAGE_STATE });
});
