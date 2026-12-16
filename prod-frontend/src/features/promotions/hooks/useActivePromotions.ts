import { useEffect, useState } from "react";
import { getPromotionSummaryPage, type PromotionSummaryPage } from "../api/getPromotionSummaryPage";

export function useActivePromotions(size: number) {
  const [currentPage, setCurrentPage] = useState(1);
  const [cursors, setCursors] = useState<Record<number, string | null>>({ 1: null });
  const [page, setPage] = useState<PromotionSummaryPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const cursor = cursors[currentPage];

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    setPage(null);
    void getPromotionSummaryPage({ size, cursor, status: "ACTIVE" })
      .then((result) => {
        if (!active) return;
        setPage(result);
        if (result.hasMore && result.nextCursor) {
          setCursors((saved) => ({ ...saved, [currentPage + 1]: result.nextCursor }));
        }
      })
      .catch(() => {
        if (active) setError("프로모션을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [size, cursor, currentPage, attempt]);

  return {
    items: page?.items ?? [],
    currentPage,
    totalPages: currentPage + (page?.hasMore && page.nextCursor ? 1 : 0),
    isLoading,
    error,
    retry: () => setAttempt((value) => value + 1),
    goToPage: (value: number) => {
      if (!isLoading && Object.hasOwn(cursors, value)) setCurrentPage(value);
    },
  };
}
