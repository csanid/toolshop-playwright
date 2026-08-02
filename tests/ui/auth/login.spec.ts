import { expect, test } from '@playwright/test';
import { LoginPage } from '../../../pages/LoginPage';
import { ADMIN_CREDENTIALS, CUSTOMER_CREDENTIALS } from '../../../helpers/api/apiClient';
import { getCurrentUser } from '../../../helpers/api/users';
import { AUTH_TOKEN_KEY } from '../../../auth/tokenStorage';

test('customer can log in via the UI', async ({ page, request }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CUSTOMER_CREDENTIALS.email, CUSTOMER_CREDENTIALS.password);

  // Login triggers a full page reload rather than an Angular route change, so a more generous timeout is needed
  await page.waitForURL(/\/account/, { timeout: 20_000 });
  await expect(page.getByTestId('nav-menu')).toBeVisible();

  // Verify that the admin dashboard isn't displayed to customers
  await expect(page.getByTestId('nav-admin-dashboard')).toHaveCount(0);

  // Verify that the JWT was persisted to localStorage under the same key the app reads on boot
  const token = await page.evaluate((key) => localStorage.getItem(key), AUTH_TOKEN_KEY);
  expect(token).toBeTruthy();

  // Verify that the user's first and last names are displayed
  const user = await getCurrentUser(request, token!);
  await expect(page.getByTestId('nav-menu')).toHaveText(`${user.first_name} ${user.last_name}`);
});

test('customer login attempt with wrong password shows an error and does not log the user in', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(CUSTOMER_CREDENTIALS.email, 'wrong-password');

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByTestId('nav-menu')).toHaveCount(0);

  // A failed login must not create a session
  const token = await page.evaluate((key) => localStorage.getItem(key), AUTH_TOKEN_KEY);
  expect(token).toBeNull();
});

test('admin can log in via the UI and access the admin dashboard', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(ADMIN_CREDENTIALS.email, ADMIN_CREDENTIALS.password);

  await page.waitForURL(/\/admin\/dashboard/, { timeout: 20_000 });
  await expect(page.getByTestId('nav-menu')).toBeVisible();
  await expect(page.getByTestId('nav-admin-dashboard')).toHaveCount(1);

  // Verify that the JWT was persisted to localStorage under the same key the app reads on boot
  const token = await page.evaluate((key) => localStorage.getItem(key), AUTH_TOKEN_KEY);
  expect(token).toBeTruthy();
});

test('admin login attempt with wrong password shows an error and does not log the user in', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(ADMIN_CREDENTIALS.email, 'wrong-password');

  await expect(loginPage.errorMessage).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByTestId('nav-menu')).toHaveCount(0);
  await expect(page.getByTestId('nav-admin-dashboard')).toHaveCount(0);

  // A failed login must not create a session
  const token = await page.evaluate((key) => localStorage.getItem(key), AUTH_TOKEN_KEY);
  expect(token).toBeNull();
});
