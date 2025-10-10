// hooks/useProducts.ts
import { useEffect, useState } from "react";

export type RemoteProduct = {
  id: number;
  title: string;
  price: number;
  image: string;
  category?: string;
  description?: string;
};

export default function useProducts() {
  const [data, setData] = useState<RemoteProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function fetchProducts() {
      try {
        setLoading(true);
        const res = await fetch("https://fakestoreapi.com/products?limit=12");
        const json = await res.json();
        if (!mounted) return;
        setData(json);
      } catch (err: any) {
        if (!mounted) return;
        setError(err?.message ?? "Failed to load");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      mounted = false;
    };
  }, []);

  return { data, loading, error };
}
