import {useEffect, useState} from "react";
import type {ProductDetailsData} from "../../../api/products/types/common";
import {apiGetProductDetails} from "../../../api/products/products";

export function useProductDetails(id?: string) {
  const [data, setData] = useState<ProductDetailsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchOnce(validId: string) {
    setLoading(true);
    setError(null);
    const res = await apiGetProductDetails(validId);
    console.log(res);
    if (!res.ok) {
      setError(res.error ?? "불러오기 실패");
      setData(null);
    } else {
      setData(res.data ?? null);
    }
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;

    async function run() {
      // id가 없으면 네트워크 호출을 스킵하되, 상태는 정상적으로 마무리
      if (!id) {
        if (!cancelled) {
          setLoading(false);
          setError("no-id");
          setData(null);
        }
        return;
      }
      if (!cancelled) await fetchOnce(id);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const reload = () => {
    if (!id) return;
    fetchOnce(id);
  };

  return { data, loading, error, reload };
}
