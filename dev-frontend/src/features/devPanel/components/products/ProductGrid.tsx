// src/features/devPanel/components/products/ProductGrid.tsx
import { useEffect, useMemo, useState } from "react";
import type { SummarizedProduct } from "../../api/products/types/resp";
import { GetSummarizedProducts } from "../../api/products/products.ts";
import ProductSummaryCard from "./ProductSummaryCard";

type Props = {
  mine?: boolean;           // 내 상품 페이지 여부
  pageSize?: number;        // 기본 20
  onItemClick?: (id: string) => void;
};

const PLACEHOLDER_CARD = {
  id: "__placeholder__",
  name: "준비 중",
  description: "아직 상품 준비 중입니다.",
  price: 0,
  quantity: 0,
  image: null as string | null,
};

export default function ProductGrid({ mine, pageSize = 20, onItemClick }: Props) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SummarizedProduct[]>([]);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const size = pageSize ?? 20;

  const totalPages = useMemo(() => {
    if (total == null) return undefined;
    return Math.max(1, Math.ceil(total / size));
  }, [total, size]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const resp = await GetSummarizedProducts({ page, size, mine });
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

  // 4행×5열 = 20개를 강제로 채우기 위해 placeholder 삽입
  const padded = useMemo(() => {
    const arr = [...items];
    while (arr.length < size) {
      arr.push({ ...PLACEHOLDER_CARD, id: `${PLACEHOLDER_CARD.id}-${arr.length}` } as any);
    }
    return arr.slice(0, size);
  }, [items, size]);

  const canPrev = page > 1;
  const canNext = useMemo(() => {
    if (total != null) return page < Math.ceil(total / size);
    return items.length === size; // total 없으면 pageSize 꽉 찼을 때 다음이 있다고 가정
  }, [page, size, total, items.length]);

  return (
      <div className="flex flex-col gap-4">
        {/* 본문: 4행×5열 그리드 (고정 높이/overflow 제거 → 페이지 전체 스크롤 가능) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {padded.map((p) => {
            const isPlaceholder = typeof p.id === "string" && p.id.startsWith("__placeholder__");
            if (isPlaceholder) {
              return (
                  <div key={p.id} className="text-center">
                    <ProductSummaryCard product={p} isPlaceholder onClick={onItemClick}/>
                  </div>
              );
            }
            return (
                <ProductSummaryCard
                    key={p.id}
                    product={p}
                    isPlaceholder={false}
                    onClick={onItemClick}
                />
            );
          })}
        </div>

        {/* 하단: 페이지네이션(하단만 표시) */}
        <div className="flex items-center gap-2 justify-center">
          <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!canPrev || loading}
          >
            이전
          </button>
          <div className="text-sm">
            페이지 <strong>{page}</strong>
            {totalPages ? <> / {totalPages}</> : null}
          </div>
          <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              onClick={() => setPage((p) => p + 1)}
              disabled={!canNext || loading}
          >
            다음
          </button>
          {loading && <span className="text-sm opacity-70">불러오는 중…</span>}
        </div>
      </div>
  );
}
