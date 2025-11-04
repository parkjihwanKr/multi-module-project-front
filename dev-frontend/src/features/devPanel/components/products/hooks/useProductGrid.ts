// src/features/devPanel/components/products/hooks/useProductGrid.ts
import { useEffect, useMemo, useState } from "react";
import { apiGetSummarizedProducts } from "../../../api/products/products.ts";
import type {
  ProductGridParams,
  ProductPageState,
  SummarizedProduct,
} from "../types/ui";

const DEFAULT_PAGE_SIZE = 20;

const PLACEHOLDER_CARD: SummarizedProduct & { id: string } = {
  id: "__placeholder__",
  name: "준비 중",
  description: "아직 상품 준비 중입니다.",
  price: 0,
  quantity: 0,
  image: null,
};

export function useProductGrid(params: ProductGridParams): ProductPageState {
  const { mine, pageSize = DEFAULT_PAGE_SIZE } = params;
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SummarizedProduct[]>([]);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const size = pageSize ?? DEFAULT_PAGE_SIZE;

  // mine/size 변경 시 1페이지로 안전 리셋(불필요 업데이트 방지 가드)
  useEffect(() => {
    setPage((p) => (p !== 1 ? 1 : p));
  }, [Boolean(mine), size]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const resp
            = await apiGetSummarizedProducts({ page, size, mine });
        if (!mounted) return;
        setItems(resp.items ?? []);
        setTotal(resp.total);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [page, size, mine]);

  // 항상 size개를 보장 (부족분은 플레이스홀더로 채움)
  const padded = useMemo(() => {
    const arr = [...items];
    while (arr.length < size) {
      const idx = arr.length;
      arr.push({ ...PLACEHOLDER_CARD, id: `${PLACEHOLDER_CARD.id}-${page}-${idx}` });
    }
    return arr.slice(0, size);
  }, [items, size, page]);

  const totalPages = useMemo(() => {
    if (total == null) return undefined;
    return Math.max(1, Math.ceil(total / size));
  }, [total, size]);

  const canPrev = page > 1;
  const canNext = useMemo(() => {
    if (total != null) return page < Math.ceil(total / size);
    // total 미제공 시 size만큼 받아오면 다음 페이지 있다고 가정
    return items.length === size;
  }, [page, size, total, items.length]);

  return {
    page, setPage, total, totalPages, loading,
    items, padded, canPrev, canNext,
  };
}
