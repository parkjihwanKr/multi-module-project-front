// src/features/devPanel/components/products/ProductGrid.tsx
import {useEffect, useMemo, useState} from "react";
import type {SummarizedProduct} from "../../api/products";
import {GetSummarizedProducts} from "../../api/products";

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
  image: null,
};

export default function ProductGrid({ mine, pageSize = 20, onItemClick }: Props) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SummarizedProduct[]>([]);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const totalPages = useMemo(() => {
    if (total == null) return undefined;
    return Math.max(1, Math.ceil(total / pageSize));
  }, [total, pageSize]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const resp = await GetSummarizedProducts({ page, size: pageSize, mine });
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
  }, [page, pageSize, mine]);

  // 4행×5열 = 20개를 강제로 채우기 위해 placeholder 삽입
  const padded = useMemo(() => {
    const arr = [...items];
    while (arr.length < pageSize) {
      arr.push({ ...PLACEHOLDER_CARD, id: `${PLACEHOLDER_CARD.id}-${arr.length}` });
    }
    return arr.slice(0, pageSize);
  }, [items, pageSize]);

  const canPrev = page > 1;
  const canNext = useMemo(() => {
    // 서버가 total을 리턴하면 total 기반으로, 아니면 item 개수로 추정
    if (total != null) {
      return page < Math.ceil(total / pageSize);
    }
    return items.length === pageSize; // total 없으면 pageSize 꽉 찼을 때 다음이 있다고 가정
  }, [page, pageSize, total, items.length]);

  return (
      <div className="flex flex-col gap-4">
        {/* 상단: 페이지네이션 */}
        <div className="flex items-center gap-2">
          <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!canPrev || loading}
          >
            이전
          </button>
          <div className="text-sm">
            페이지{" "}
            <strong>{page}</strong>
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

        {/* 본문: 4행×5열 그리드 */}
        <div
            className="
          grid
          grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5
          gap-4
        "
        >
          {padded.map((p) => {
            const isPlaceholder = p.id.startsWith("__placeholder__");
            return (
                <div
                    key={p.id}
                    className="border rounded-xl p-3 flex flex-col gap-2 hover:shadow transition cursor-default"
                    onClick={() => {
                      if (!isPlaceholder && onItemClick) onItemClick(p.id);
                    }}
                >
                  {/* 이미지 영역 */}
                  {p.image ? (
                      <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-32 object-cover rounded-md"
                      />
                  ) : (
                      <div className="w-full h-32 rounded-md border flex items-center justify-center text-xs text-gray-500">
                        아직 상품 준비 중입니다.
                      </div>
                  )}

                  {/* 텍스트 영역 */}
                  <div className="flex-1">
                    <div className="font-semibold truncate">{p.name}</div>
                    <div className="text-xs text-gray-500 line-clamp-2">
                      {p.description}
                    </div>
                  </div>

                  {/* 가격/재고 */}
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>가격</span>
                      <strong>
                        {p.price?.toLocaleString?.() ?? p.price} 원
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>수량</span>
                      <strong>{p.quantity}</strong>
                    </div>
                  </div>

                  {/* 상세 버튼 (placeholder는 비활성화) */}
                  <button
                      className="mt-1 px-2 py-1 border rounded disabled:opacity-50"
                      disabled={isPlaceholder}
                  >
                    {isPlaceholder ? "준비 중" : "상세보기"}
                  </button>
                </div>
            );
          })}
        </div>

        {/* 하단: 페이지네이션(복제) */}
        <div className="flex items-center gap-2">
          <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!canPrev || loading}
          >
            이전
          </button>
          <div className="text-sm">
            페이지{" "}
            <strong>{page}</strong>
            {totalPages ? <> / {totalPages}</> : null}
          </div>
          <button
              className="px-3 py-1 border rounded disabled:opacity-50"
              onClick={() => setPage((p) => p + 1)}
              disabled={!canNext || loading}
          >
            다음
          </button>
        </div>
      </div>
  );
}
