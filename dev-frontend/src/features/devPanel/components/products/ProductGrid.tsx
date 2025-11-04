// src/features/devPanel/components/products/ProductGrid.tsx
import ProductSummaryCard from "./ProductSummaryCard";
import { useProductGrid } from "./hooks/useProductGrid";
import type { ProductGridParams } from "./types/ui";
import Pagination from "../../components/common/Pagination.tsx";

type Props = ProductGridParams & {
  onItemClick?: (id: string) => void;
};

export default function ProductGrid({ mine, pageSize = 20, onItemClick }: Props) {
  const {
    page, setPage, totalPages, loading,
    padded, canPrev, canNext,
  } = useProductGrid({ mine, pageSize });

  return (
      <div className="flex flex-col gap-4">
        {/* 본문: 반응형 그리드, 항상 20칸 보장 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {padded.map((p) => {
            const isPlaceholder
                = typeof p.id === "string" && p.id.startsWith("__placeholder__");
            return (
                <ProductSummaryCard
                    key={p.id}
                    product={p}
                    isPlaceholder={isPlaceholder}
                    onClick={isPlaceholder ? undefined : onItemClick}
                />
            );
          })}
        </div>

        {/* 하단: 페이지네이션 */}
        <Pagination
            page={page}
            totalPages={totalPages}
            canPrev={canPrev}
            canNext={canNext}
            loading={loading}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => p + 1)}
            onChangePage={(to) =>
                setPage(() => Math.max(1, totalPages ? Math.min(totalPages, to) : to))}
        />
      </div>
  );
}
