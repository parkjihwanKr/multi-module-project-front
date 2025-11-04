import { useEffect, useMemo, useState } from "react";
import { apiGetSummarizedProducts } from "../../../api/products/products";
import type {
  ProductGridParams,
  ProductPageState,
  SummarizedProduct,
  PlaceholderFactory,
} from "../types/ui";

const DEFAULT_PAGE_SIZE = 20;

// 플레이스홀더 생성기 (페이지/인덱스 기반으로 key 안정화)
const makePlaceholder: PlaceholderFactory = (idx, page) => ({
  id: `__placeholder__-${page}-${idx}`,
  name: "준비 중",
  description: "아직 상품 준비 중입니다.",
  image: null,
});

/**
 * 서버에서 상품을 가져오고, 항상 pageSize(기본 20)개로 패딩해 반환합니다.
 * 기존 ProductGrid.tsx의 로직을 훅으로 분리했습니다.  :contentReference[oaicite:2]{index=2}
 */
export function useProductGrid(params: ProductGridParams): ProductPageState {
  const { mine, pageSize = DEFAULT_PAGE_SIZE } = params;
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SummarizedProduct[]>([]);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const size = pageSize ?? DEFAULT_PAGE_SIZE;

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const resp = await apiGetSummarizedProducts({ page, size, mine });
        if (!mounted) return;
        setItems(resp.items ?? []);
        setTotal(resp.total);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [page, size, mine]);

  // 항상 size개를 보장 (부족분은 플레이스홀더로 채움)
  const padded = useMemo(() => {
    const arr = [...items];
    while (arr.length < size) {
      const idx = arr.length;
      arr.push(makePlaceholder(idx, page));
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
    // total 미지정 시, 서버가 size만큼 채워줬다면 다음 페이지가 있다고 가정
    return items.length === size;
  }, [page, size, total, items.length]);

  return {
    page,
    setPage,
    total,
    totalPages,
    loading,
    items,
    padded,
    canPrev,
    canNext,
  };
}
