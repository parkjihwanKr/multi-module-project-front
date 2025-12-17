import {useCallback, useEffect, useMemo, useState} from "react";
import {apiGetSummarizedProducts} from "../../../api/products/products.ts";
import type {
  GetSummarizedProductsParams,
  SummarizedProductsResp
} from "../../../api/products/types";

type ProductSummary = SummarizedProductsResp["items"][number];

export function useSummarizedProducts(opts: { mine?: boolean; size?: number; auto?: boolean } = {}) {
  const { mine = false, size = 20, auto = true } = opts;

  const [items, setItems] = useState<ProductSummary[]>([]);
  const [page, setPage] = useState(1); // 1-base
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [total, setTotal] = useState<number | undefined>(undefined);

  const hasMore = useMemo(() => {
    if (typeof total === "number") return items.length < total;
    // total이 없으면 배치 크기로 추정
    return true;
  }, [items.length, total]);

  const load = useCallback(async (nextPage: number) => {
    setLoading(true);
    setErr(null);
    try {
      const params: GetSummarizedProductsParams = { page: nextPage, size, mine };
      const resp = await apiGetSummarizedProducts(params);

      if (!resp.ok) {
        // 실패여도 스펙을 따르므로 items/total는 안전
        if (nextPage === 1) setItems(resp.items ?? []);
        else setItems(prev => [...prev, ...(resp.items ?? [])]);
        if (typeof resp.total === "number") setTotal(resp.total);
        setPage(nextPage);
        // 필요시 메시지 없이도 별도 UI에서 "다시 시도" 제공
        return;
      }

      const batch = resp.items ?? [];
      setItems(prev => (nextPage === 1 ? batch : [...prev, ...batch]));
      if (typeof resp.total === "number") setTotal(resp.total);
      // total이 없으면 size보다 작은 배치를 받았을 때 끝이라고 추정해도 됨(옵션)
      setPage(nextPage);
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }, [mine, size]);

  const reload = useCallback(() => {
    setTotal(undefined);
    load(1);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) load(page + 1);
  }, [loading, hasMore, page, load]);

  useEffect(() => {
    if (auto) reload();
  }, [auto, reload, mine, size]);

  return { items, loading, err, page, total, hasMore, reload, loadMore };
}