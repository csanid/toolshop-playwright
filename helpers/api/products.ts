import { APIRequestContext } from '@playwright/test';
import { API_BASE_URL } from './apiClient';
import { ProductData } from '../../fixtures/product.factory';

export interface Product extends ProductData {
  id: string;
}

export interface Brand {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface ProductImage {
  id: string;
  file_name: string;
  title: string;
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

// POST /products
export async function createProduct(
  request: APIRequestContext,
  token: string,
  product: ProductData
): Promise<Product> {
  const response = await request.post(`${API_BASE_URL}/products`, {
    headers: authHeaders(token),
    data: product,
  });

  if (!response.ok()) {
    throw new Error(`Failed to create product: ${response.status()} ${await response.text()}`);
  }

  return response.json();
}

// DELETE /products/{id}
export async function deleteProduct(request: APIRequestContext, token: string, id: string): Promise<void> {
  const response = await request.delete(`${API_BASE_URL}/products/${id}`, {
    headers: authHeaders(token),
  });

  if (!response.ok() && response.status() !== 404) {
    throw new Error(`Failed to delete product ${id}: ${response.status()} ${await response.text()}`);
  }
}

// GET /brands: used to resolve a real brand_id for test-data factories
export async function getBrands(request: APIRequestContext): Promise<Brand[]> {
  const response = await request.get(`${API_BASE_URL}/brands`);
  const body = await response.json();
  return Array.isArray(body) ? body : body.data;
}

// GET /categories: used to resolve a real category_id for test-data factories
export async function getCategories(request: APIRequestContext): Promise<Category[]> {
  const response = await request.get(`${API_BASE_URL}/categories`);
  const body = await response.json();
  return Array.isArray(body) ? body : body.data;
}

// GET /images: used to resolve a real product_image_id for test-data factories
export async function getImages(request: APIRequestContext): Promise<ProductImage[]> {
  const response = await request.get(`${API_BASE_URL}/images`);
  const body = await response.json();
  return Array.isArray(body) ? body : body.data;
}
