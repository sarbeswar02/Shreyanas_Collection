import apiClient from "./apiClient";
import type { AxiosResponse } from "axios";

export type CartItemPayload = {
  productId: string;
  quantity?: number;
};

export type CartItem = {
  id: string;
  title?: string;
  price?: number;
  qty: number;
  image?: string;
};

export type Cart = {
  items: CartItem[];
  subtotal?: number;
  total?: number;
  tax?: number;
};

/**
 * GET /cart
 */
export async function getCart(): Promise<Cart> {
  try {
    const res: AxiosResponse<{ data: Cart }> = await apiClient.get("/cart");
    return res.data?.data ?? { items: [] };
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * POST /cart
 */
export async function addToCart(payload: CartItemPayload): Promise<Cart> {
  try {
    const res: AxiosResponse<{ data: Cart }> = await apiClient.post("/cart", payload);
    return res.data.data;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * PATCH /cart
 */
export async function updateCartItem(payload: CartItemPayload): Promise<Cart> {
  try {
    const res: AxiosResponse<{ data: Cart }> = await apiClient.patch("/cart", payload);
    return res.data.data;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * DELETE /cart/:productId
 */
export async function removeCartItem(productId: string): Promise<Cart> {
  try {
    const res: AxiosResponse<{ data: Cart }> = await apiClient.delete(`/cart/${productId}`);
    return res.data.data;
  } catch (e) {
    throw mapError(e);
  }
}

/**
 * DELETE /cart
 */
export async function clearCart(): Promise<{ success: boolean }> {
  try {
    const res = await apiClient.delete("/cart");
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
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
