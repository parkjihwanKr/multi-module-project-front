import { useCallback, useEffect, useMemo, useState } from "react";
import { GetSummarizedProducts } from "../api/products/products";
import type { GetSummarizedProductsParams } from "@/features/devPanel/api/products/types";

type Options = {
  mine?: boolean;
  size?: number;   // default 20
  auto?: boolean;  // mount 시 자동 로드 (default true)
};

export function useSummarizedProducts(opts: Options = {}) {
  const { mine = false, size = 20, auto = true } = opts;

  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState<number>(1);   // ★ 1-base
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [exhausted, setExhausted] = useState(false); // 더 이상 없음을 추정

  const hasMore = useMemo(() => !exhausted, [exhausted]);

  const load = useCallback(async (nextPage: number) => {
    setLoading(true);
    setErr(null);
    try {
      const params: GetSummarizedProductsParams = {
        page: nextPage,
        size,
        mine,
      };
      const resp = await GetSummarizedProducts(params);
      if (!resp?.ok) {
        setErr("상품 목록을 불러오지 못했습니다.");
        return;
      }
      const batch = resp.items ?? [];
      setItems(prev => nextPage === 1 ? batch : [...prev, ...batch]);
      setPage(nextPage);
      // 서버 응답 스펙에 total/page 정보가 없으므로, 빈 배열이면 더 없음으로 간주
      if (batch.length < size) setExhausted(true);
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }, [size, mine]);

  const reload = useCallback(() => {
    setExhausted(false);
    load(1);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!loading && !exhausted) {
      load(page + 1);
    }
  }, [loading, exhausted, page, load]);

  useEffect(() => {
    if (auto) reload();
    // mine/size 변경 시 재조회
  }, [mine, size, auto, reload]);

  return { items, loading, err, page, hasMore, reload, loadMore };
}
