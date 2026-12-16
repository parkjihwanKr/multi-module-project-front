import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import ReviewListPageFrame from "../../../components/review/ReviewListPageFrame";
import ReviewListTable, { type ReviewListTableItem } from "../../../components/review/ReviewListTable";
import { getMyPromotionPage } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

const PAGE_SIZE = 20;

export default function PromotionRequesterFinalApprovalListPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<GetPromotionResponse[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage("");
    void getMyPromotionPage(currentCursor, "FINALS_REQUESTER_PENDING")
      .then((page) => {
        if (!active) return;
        setItems(page.items ?? []);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => { if (active) setErrorMessage("승인 대상을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [currentCursor, currentPage]);

  const tableItems: ReviewListTableItem[] = items.map((item) => ({
    id: item.id,
    name: item.targetName ?? item.productId,
    description: item.description || item.title || "-",
    type: item.type,
    status: item.status,
  }));
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  return <ReviewListPageFrame
      title="요청자의 프로모션 최종안 승인"
      description="최종안이 제출된 내 프로모션을 확인하고 승인 또는 반려합니다.">
    {isLoading ? <p role="status">승인 대상을 불러오는 중입니다.</p> : null}
    {errorMessage ?
        <p className="promotion-form-message" role="alert">
          {errorMessage}
        </p> : null}
    {!isLoading && !errorMessage ?
        <ReviewListTable emptyMessage="승인 대기 중인 프로모션 최종안이 없습니다."
                         items={tableItems}
                         currentPage={currentPage}
                         pageSize={PAGE_SIZE}
                         onSelect={(item) => navigate(`/promotions/requester-final-approvals/${encodeURIComponent(item.id)}`)}
        /> : null}
    <Pagination
        ariaLabel="프로모션 최종안 승인 대상 페이지 이동"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
    />
  </ReviewListPageFrame>;
}
