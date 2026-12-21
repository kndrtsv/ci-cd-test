import { APIRequestContext } from "@playwright/test";

export const API_URL = process.env.API_URL ?? "http://127.0.0.1:5000/api";

export interface TestUser {
  fullName: string;
  email: string;
  password: string;
}

export interface Product {
  _id: string;
  title: string;
  brand: string;
  category: string;
  price: number;
  sizes: string[];
  images: string[];
}

export function createTestUser(): TestUser {
  return {
    fullName: "E2E User",
    email: `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`,
    password: "12345678",
  };
}

export async function registerUser(
  request: APIRequestContext,
  user: TestUser
): Promise<void> {
  const response = await request.post(`${API_URL}/users/register`, {
    data: user,
  });
  if (!response.ok()) {
    throw new Error(
      `Failed to register test user: ${response.status()} ${await response.text()}`
    );
  }
}

export async function getProducts(
  request: APIRequestContext
): Promise<Product[]> {
  const response = await request.get(`${API_URL}/products`);
  if (!response.ok()) {
    throw new Error(
      `Failed to load products: ${response.status()} ${await response.text()}`
    );
  }
  const products: Product[] = await response.json();
  if (products.length === 0) {
    throw new Error("Product catalog is empty");
  }
  return products;
}
