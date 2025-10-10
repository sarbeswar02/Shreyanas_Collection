// app/context/CartContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

/**
 * CartItem.image follows same rules as FavItem.image:
 *  - a require(...) result (number) or
 *  - an object { uri: 'https://...' }.
 * Strings will be coerced to { uri }.
 */
export type CartItem = {
  id: string;
  title: string;
  price: string | number;
  image?: any; // require(...) or { uri }
  qty?: number;
};

type CartContextType = {
  items: CartItem[];
  count: number;
  addToCart: (item: CartItem, qty?: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

function normalizeImage(img: any) {
  if (!img && img !== 0) return undefined;
  if (typeof img === "number") return img;
  if (typeof img === "string") return { uri: img };
  if (typeof img === "object") return img;
  if (__DEV__) {
    console.warn("CartContext: received unsupported image type:", typeof img, img);
  }
  return undefined;
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (item: CartItem, qty = 1) => {
    const normalizedImage = normalizeImage(item.image);
    setItems((cur) => {
      const idx = cur.findIndex((c) => c.id === item.id);
      if (idx >= 0) {
        const next = [...cur];
        next[idx] = { ...next[idx], qty: (next[idx].qty ?? 1) + qty };
        return next;
      }
      return [...cur, { ...item, image: normalizedImage, qty }];
    });
  };

  const removeFromCart = (id: string) => {
    setItems((cur) => cur.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const count = items.reduce((s, it) => s + (it.qty ?? 1), 0);

  return (
    <CartContext.Provider value={{ items, count, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
};
