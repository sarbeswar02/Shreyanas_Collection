// app/context/FavoritesContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

/**
 * FavItem.image will store a valid React Native Image source:
 *  - a require(...) result (number) or
 *  - an object { uri: 'https://...' }.
 *
 * If a plain string is passed in, we convert it to { uri: string }.
 */
export type FavItem = {
  id: string;
  title: string;
  price?: string | number;
  image?: any; // keep loose because require() returns a number
};

type FavContextType = {
  items: FavItem[];
  addFav: (item: FavItem) => void;
  removeFav: (id: string) => void;
  isFav: (id: string) => boolean;
  clearFavs: () => void;
};

const FavContext = createContext<FavContextType | undefined>(undefined);

function normalizeImage(img: any) {
  if (!img && img !== 0) return undefined;
  // require(...) returns a number (bundled asset) — allow it
  if (typeof img === "number") return img;
  // remote URI string -> convert to { uri }
  if (typeof img === "string") return { uri: img };
  // already an object like { uri: ... } -> allow
  if (typeof img === "object") return img;
  // unknown type -> warn and return undefined
  if (__DEV__) {
    console.warn("FavoritesContext: received unsupported image type:", typeof img, img);
  }
  return undefined;
}

export const FavProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<FavItem[]>([]);

  const addFav = (item: FavItem) => {
    const normalizedImage = normalizeImage(item.image);
    setItems((cur) => {
      if (cur.find((c) => c.id === item.id)) return cur;
      return [...cur, { ...item, image: normalizedImage }];
    });
  };

  const removeFav = (id: string) => setItems((cur) => cur.filter((i) => i.id !== id));
  const isFav = (id: string) => items.some((i) => i.id === id);
  const clearFavs = () => setItems([]);

  return (
    <FavContext.Provider value={{ items, addFav, removeFav, isFav, clearFavs }}>
      {children}
    </FavContext.Provider>
  );
};

export const useFavs = () => {
  const ctx = useContext(FavContext);
  if (!ctx) throw new Error("useFavs must be used inside FavProvider");
  return ctx;
};
