import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import StatusBadge from "../../../components/StatusBadge";
import ReviewHeaderMenu from "../../../components/review/ReviewHeaderMenu";
import ReviewListPageFrame from "../../../components/review/ReviewListPageFrame";
import { getMyPromotionPage } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

const REVIEW_PAGE_SIZE = 20;
type ReviewStatus = "DRAFT_SUBMITTED" | "FINALS_PENDING" | "FINALS_REQUESTER_PENDING";
const reviewStatusLabels: Record<ReviewStatus, string> = {
  DRAFT_SUBMITTED: "초안 제출",
  FINALS_PENDING: "최종 이미지 제출 대기",
  FINALS_REQUESTER_PENDING: "요청자 최종 승인 대기",
};
const promotionTypeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export default function PromotionReviewPage() {
  const navigate = useNavigate();
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>("DRAFT_SUBMITTED");
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");
    void getMyPromotionPage(currentCursor, reviewStatus)
      .then((page) => {
        if (!isActive) return;
        setPromotions(page.items ?? []);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setPromotions([]);
        setHasMore(false);
        setErrorMessage("프로모션 검수 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });
    return () => { isActive = false; };
  }, [currentCursor, currentPage, reviewStatus]);

  const selectReviewStatus = (status: ReviewStatus) => {
    setReviewStatus(status);
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  };

  return (
    <ReviewListPageFrame
      title="프로모션 검수"
      description={`${reviewStatusLabels[reviewStatus]} 상태의 프로모션을 확인합니다.`}
      headerAccessory={
        <ReviewHeaderMenu
          ariaLabel="검수 상태 필터"
          items={(Object.keys(reviewStatusLabels) as ReviewStatus[]).map((status) => ({
            value: status,
            label: reviewStatusLabels[status],
          }))}
          onSelect={selectReviewStatus}
        />
      }
    >
      {isLoading ? <p role="status">프로모션 검수 목록을 불러오고 있습니다.</p> : null}
      {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
      {!isLoading && !errorMessage ? (
        <div className="product-review-table-wrap">
          <table className="product-review-table">
            <thead><tr><th scope="col">번호</th><th scope="col">제목</th><th scope="col">설명</th><th scope="col">유형</th><th scope="col">상태</th></tr></thead>
            <tbody>
              {promotions.length ? promotions.map((promotion, index) => (
                <tr key={promotion.id} tabIndex={0} onClick={() => navigate(`/promotions/reviews/${promotion.id}`)} onKeyDown={(event) => { if (event.key === "Enter") navigate(`/promotions/reviews/${promotion.id}`); }}>
                  <td>{(currentPage - 1) * REVIEW_PAGE_SIZE + index + 1}</td>
                  <td><button type="button" className="product-review-name-link" onClick={(event) => { event.stopPropagation(); navigate(`/promotions/reviews/${promotion.id}`); }}>{promotion.title}</button></td>
                  <td>{promotion.description || "-"}</td>
                  <td>{promotionTypeLabels[promotion.type] ?? promotion.type}</td>
                  <td><StatusBadge status={promotion.status} /></td>
                </tr>
              )) : <tr><td colSpan={5}>{reviewStatusLabels[reviewStatus]} 상태의 프로모션이 없습니다.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : null}
      <Pagination ariaLabel="프로모션 검수 목록 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </ReviewListPageFrame>
  );
}
