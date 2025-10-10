import apiClient from "./apiClient";
import type { AxiosResponse } from "axios";

export interface Category {
  _id?: string;
  id?: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * GET /category
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const res: AxiosResponse<{ data: Category[] }> = await apiClient.get("/category");
    return res.data?.data ?? [];
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * GET /category/:id
 */
export async function getCategory(idOrSlug: string): Promise<Category | null> {
  try {
    const res: AxiosResponse<{ data: Category }> = await apiClient.get(`/category/${idOrSlug}`);
    return res.data?.data ?? null;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * POST /category
 */
export async function createCategory(payload: Partial<Category>): Promise<Category> {
  try {
    const res: AxiosResponse<{ data: Category }> = await apiClient.post("/category", payload);
    return res.data.data;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * PATCH /category/:id
 */
export async function updateCategory(id: string, payload: Partial<Category>): Promise<Category> {
  try {
    const res: AxiosResponse<{ data: Category }> = await apiClient.patch(`/category/${id}`, payload);
    return res.data.data;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * DELETE /category/:id
 */
export async function deleteCategory(id: string): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await apiClient.delete(`/category/${id}`);
    return res.data;
  } catch (e) {
    throw mapError(e);
  }
}

/* Helpers */
function mapError(e: unknown): Error {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyE = e as any;
  if (anyE?.response?.data) {
    const msg = anyE.response.data.message ?? JSON.stringify(anyE.response.data);
    return new Error(msg);
  }
  if (anyE?.message) return new Error(anyE.message);
  return new Error("Unknown API error");
}

export default {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
