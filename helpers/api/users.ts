import { APIRequestContext } from '@playwright/test';
import { API_BASE_URL } from './apiClient';

export interface CurrentUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
}

// GET /users/me
export async function getCurrentUser(request: APIRequestContext, token: string): Promise<CurrentUser> {
  const response = await request.get(`${API_BASE_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok()) {
    throw new Error(`Failed to fetch current user: ${response.status()} ${await response.text()}`);
  }

  return response.json();
}
