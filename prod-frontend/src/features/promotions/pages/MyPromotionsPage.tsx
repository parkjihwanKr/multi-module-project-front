import { useMemo, useState } from "react";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryCostIcon from "../../../asset/icon/promotion/summary-cost.svg";
import CautionModal from "../../../common/CautionModal";
import { normalizePromotionStatus } from "../../../constants/status";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import MyPromotionCard from "../components/MyPromotionCard";
import PromotionDeleteConfirmModal from "../components/PromotionDeleteConfirmModal";
import { deletePromotion } from "../api/deletePromotion";
import { summaryStatusItems } from "../constants/promotionDisplay";
import { useMyPromotions } from "../hooks/useMyPromotions";
import type { GetPromotionResponse } from "../types";

export default function MyPromotionsPage() {
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [promotionToDelete, setPromotionToDelete] = useState<GetPromotionResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");
  const { allPromotions, currentPage, pageCount, paginatedPromotions, promotions, removePromotion, setCurrentPage } = useMyPromotions(selectedStatus);
  const totalFee = useMemo(() => allPromotions.reduce((total, promotion) => total + Number(promotion.promotionFee || 0), 0), [allPromotions]);
  const summaryItems = [
    { icon: summaryAllIcon, label: "전체", value: `${allPromotions.length}건`, status: null },
    ...summaryStatusItems.map((item) => ({ ...item, value: `${allPromotions.filter((promotion) => normalizePromotionStatus(promotion.status) === item.status).length}건` })),
    { icon: summaryCostIcon, label: "총 비용", value: `${totalFee.toLocaleString("ko-KR")}원` },
  ];
  const closeDeleteModal = () => {
    if (isDeleting) return;
    setPromotionToDelete(null);
    setDeleteErrorMessage("");
  };
  const openDeleteModal = (promotion: GetPromotionResponse) => {
    setDeleteErrorMessage("");
    setPromotionToDelete(promotion);
  };
  const confirmDelete = async () => {
    if (!promotionToDelete || isDeleting) return;
    setIsDeleting(true);
    setDeleteErrorMessage("");
    try {
      await deletePromotion(promotionToDelete.id);
      removePromotion(promotionToDelete.id);
      setPromotionToDelete(null);
    } catch {
      setDeleteErrorMessage("프로모션 삭제에 실패했습니다. 종료 또는 취소 상태인지 확인해 주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

  return <SiteLayout>
    <section className="my-promotions-page" aria-labelledby="my-promotions-title">
      <header><div className="promotion-title-row"><span aria-hidden="true" /><h1 id="my-promotions-title">나의 프로모션 보기</h1><button type="button" className="promotion-guideline-button" aria-label="프로모션 사용 가이드라인 보기" onClick={() => setIsGuidelineOpen(true)}><img src={guidelineIcon} alt="" /></button></div><p>등록한 프로모션의 상태, 노출 기간, 비용 정보를 확인합니다.</p></header>
      <div className="promotion-summary-strip" aria-label="프로모션 요약">
        {summaryItems.map((item) => item.label === "총 비용" ? <span key={item.label} className="is-total-cost"><img src={item.icon} alt="" /><span className="promotion-summary-copy">{item.label} <strong>{item.value}</strong></span></span> : <button key={item.label} type="button" className={selectedStatus === item.status ? "is-selected" : undefined} aria-pressed={selectedStatus === item.status} onClick={() => setSelectedStatus(item.status ?? null)}><img src={item.icon} alt="" /><span className="promotion-summary-copy">{item.label} <strong>{item.value}</strong></span></button>)}
      </div>
      <ul className="my-promotion-list" aria-label="나의 프로모션 목록">
        {paginatedPromotions.map((promotion) => <li key={promotion.id} className="my-promotion-list-item"><MyPromotionCard promotion={promotion} onDelete={openDeleteModal} /></li>)}
      </ul>
      {promotions.length > 0 && pageCount > 1 ? <Pagination ariaLabel="나의 프로모션 페이지 이동" currentPage={currentPage} totalPages={pageCount} onPageChange={setCurrentPage} /> : null}
    </section>
    {isGuidelineOpen ? <CautionModal title="프로모션 사용 가이드라인" items={["프로모션의 상품명, 설명, 기간, 비용을 확인하고 등록해 주세요.", "초안 제출과 초안 거절 상태의 프로모션은 수정할 수 있습니다.", "기간 종료 또는 취소 상태의 프로모션은 삭제할 수 있습니다.", "진행 중인 프로모션은 환불 요청을 접수할 수 있습니다."]} onClose={() => setIsGuidelineOpen(false)} /> : null}
    {promotionToDelete ? <PromotionDeleteConfirmModal errorMessage={deleteErrorMessage} isDeleting={isDeleting} promotion={promotionToDelete} onClose={closeDeleteModal} onConfirm={() => void confirmDelete()} /> : null}
  </SiteLayout>;
}
