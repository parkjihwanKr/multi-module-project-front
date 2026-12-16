import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FinalReviewListPage, { type FinalReviewListItem } from "../../../common/components/FinalReviewListPage";
import { getPromotionSummaryPage, type PromotionSummaryItem } from "../api/getPromotionSummaryPage";

const PROMOTION_TYPE_LABELS: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

/** 관리자가 요청자 승인 완료 프로모션의 최종안을 검토하는 목록 페이지다. */
export default function PromotionAdminFinalReviewListPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<PromotionSummaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    void getPromotionSummaryPage({ size: 20, status: "REQUESTER_APPROVED" })
      .then((page) => { if (active) setItems(page.items ?? []); })
      .catch(() => { if (active) setErrorMessage("프로모션 최종 승인 대상을 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const reviewItems: FinalReviewListItem[] = items.map((item) => ({
    id: item.id,
    name: item.title || item.targetName || item.targetId,
    description: `${PROMOTION_TYPE_LABELS[item.type] ?? item.type} · ${item.description || "설명 없음"}`,
    createdAt: item.updatedAt || item.createdAt,
    status: item.status,
  }));

  return <FinalReviewListPage
    ariaLabel="프로모션 관리자 최종 승인 목록 페이지 이동"
    description="요청자가 승인한 프로모션 최종안을 검토합니다."
    emptyMessage="관리자 최종 승인 대기 중인 프로모션이 없습니다."
    errorMessage={errorMessage}
    isLoading={isLoading}
    items={reviewItems}
    nameLabel="프로모션명"
    onSelect={(item) => navigate(`/promotions/admin/final-reviews/${encodeURIComponent(item.id)}`)}
    title="프로모션 관리자 최종 승인"
  />;
}
