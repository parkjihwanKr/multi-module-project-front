import { useCallback } from "react";
import { useProductGrid } from "../components/products/hooks/useProductGrid";
import Pagination from "../components/common/Pagination";
import ProductCards from "../components/products/ProductCards";
import { useNavigate } from "react-router-dom";

export default function ProductsPage() {
  const mine = false;
  const pageSize = 20;

  const {
    page, setPage, totalPages, loading,
    padded, canPrev, canNext,
  } = useProductGrid({ mine, pageSize });

  const navigate = useNavigate();
  const handleItemClick = useCallback((id: string) => {
    navigate(`/products/${id}`);
  }, [navigate]);

  return (
      <div className="flex flex-col gap-4">
        {/* 5x4 고정 그리드 (각 페이지 20칸 보장) */}
        <ProductCards
            items={padded}
            onItemClick={handleItemClick}
        />

        {/* 하단 페이지네이션 */}
        <Pagination
            page={page}
            totalPages={totalPages}
            canPrev={canPrev}
            canNext={canNext}
            loading={loading}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => p + 1)}
            onChangePage={(to) =>
                setPage(() =>
                    Math.max(1, totalPages ? Math.min(totalPages, to) : to)
                )
            }
        />
      </div>
  );
}
