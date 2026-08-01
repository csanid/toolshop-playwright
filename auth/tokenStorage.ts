import { Page } from '@playwright/test';

// The Angular app reads its JWT from this localStorage key on boot to establish the session
export const AUTH_TOKEN_KEY = 'auth-token';

export async function seedAuthToken(page: Page, token: string): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, value),
    { key: AUTH_TOKEN_KEY, value: token }
  );
}
