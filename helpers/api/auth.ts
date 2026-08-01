import { APIRequestContext } from '@playwright/test';
import { ADMIN_CREDENTIALS, API_BASE_URL } from './apiClient';

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// POST /users/login
export async function getAuthToken(
  request: APIRequestContext,
  email: string,
  password: string
): Promise<string> {
  const response = await request.post(`${API_BASE_URL}/users/login`, {
    data: { email, password },
  });

  if (!response.ok()) {
    throw new Error(`Login failed for ${email}: ${response.status()} ${await response.text()}`);
  }

  const body: LoginResponse = await response.json();
  return body.access_token;
}
