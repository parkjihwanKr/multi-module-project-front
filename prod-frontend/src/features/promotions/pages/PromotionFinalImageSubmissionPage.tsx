import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import ReviewListPageFrame from "../../../components/review/ReviewListPageFrame";
import ReviewListTable, { type ReviewListTableItem } from "../../../components/review/ReviewListTable";
import { getFinalsPendingPromotionSummaryPage, type PromotionSummaryItem } from "../api/getPromotionSummaryPage";

const PAGE_SIZE = 20;
const PROMOTION_TYPE_LABELS: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
  TIME_SALE: "타임세일",
};

/** ILLUSTRATOR가 최종 이미지를 제출할 FINALS_PENDING 프로모션을 선택한다. */
export default function PromotionFinalImageSubmissionPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<PromotionSummaryItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));
  const tableItems: ReviewListTableItem[] = items.map(toTableItem);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage("");
    // GetPromotionSummaryPageHandler에는 최종 이미지 제출 대기 상태만 요청한다.
    void getFinalsPendingPromotionSummaryPage({ cursor: currentCursor, size: PAGE_SIZE })
      .then((page) => {
        if (!active) return;
        setItems(page.items ?? []);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
        setHasMore(false);
        setErrorMessage("최종 이미지 제출 대상을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [currentCursor, currentPage]);

  return <ReviewListPageFrame title="프로모션 이미지 최종안 제출" description="최종 이미지 제출 대기 상태의 프로모션만 조회합니다.">
    {isLoading ? <p role="status">최종 이미지 제출 대상을 불러오는 중입니다.</p> : null}
    {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
    {!isLoading && !errorMessage ? <ReviewListTable items={tableItems} currentPage={currentPage} pageSize={PAGE_SIZE} emptyMessage="최종 이미지 제출 대기 프로모션이 없습니다." onSelect={(item) => navigate(`/promotions/my/${item.id}/final-submit`)} /> : null}
    <Pagination ariaLabel="프로모션 최종 이미지 제출 대상 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
  </ReviewListPageFrame>;
}

function toTableItem(item: PromotionSummaryItem): ReviewListTableItem {
  return {
    id: item.id,
    name: item.targetName ?? item.targetId,
    description: item.description || item.title || "-",
    type: PROMOTION_TYPE_LABELS[item.type] ?? item.type,
    status: item.status,
  };
}
