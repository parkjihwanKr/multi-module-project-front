import { useEffect, useState } from "react";
import type { ProductDetailsData } from "../../../api/products/types/common";
import { apiGetProductDetails } from "../../../api/products/products";

export function useProductDetails(id?: string) {
  const [data, setData] = useState<ProductDetailsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!id) return;
      setLoading(true);
      setError(null);
      const res = await apiGetProductDetails(id);
      if (cancelled) return;
      if (!res.ok) setError(res.error ?? "불러오기 실패");
      else setData(res.data ?? null);
      setLoading(false);
    }
    run();
    return () => { cancelled = true; };
  }, [id]);

  const reload = async () => {
    if (!id) return { ok: false, error: "no-id" as const };
    const r = await apiGetProductDetails(id);
    if (r.ok) setData(r.data ?? null);
    else setError(r.error ?? "불러오기 실패");
    return r;
  };

  return { data, loading, error, reload } as const;
}
