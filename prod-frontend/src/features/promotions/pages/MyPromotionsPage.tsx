import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import detailCalendarIcon from "../../../asset/icon/promotion/detail-calendar.svg";
import detailEditIcon from "../../../asset/icon/promotion/detail-edit.svg";
import detailReasonIcon from "../../../asset/icon/promotion/detail-reason.svg";
import productPreviewIcon from "../../../asset/icon/promotion/product-preview.svg";
import promotionTagIcon from "../../../asset/icon/promotion/promotion-tag.svg";
import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryCancelledIcon from "../../../asset/icon/promotion/summary-cancelled.svg";
import summaryCostIcon from "../../../asset/icon/promotion/summary-cost.svg";
import summaryExpiredIcon from "../../../asset/icon/promotion/summary-expired.svg";
import summaryRejectedIcon from "../../../asset/icon/promotion/summary-rejected.svg";
import summaryReviewIcon from "../../../asset/icon/promotion/summary-review.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import SiteLayout from "../../../components/SiteLayout";
import { getMyPromotions } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

const statusLabels: Record<string, string> = {
  ACTIVE: "진행중",
  COMPLETED: "기간 만료",
  REVIEW_PENDING: "심사중",
  REJECTED: "반려",
  CANCELLED: "취소",
};

const summaryStatusItems = [
  { icon: summaryActiveIcon, label: "진행 중", status: "ACTIVE" },
  { icon: summaryExpiredIcon, label: "기간 만료", status: "COMPLETED" },
  { icon: summaryRejectedIcon, label: "반려됨", status: "REJECTED" },
  { icon: summaryReviewIcon, label: "심사 중", status: "REVIEW_PENDING" },
  { icon: summaryCancelledIcon, label: "취소됨", status: "CANCELLED" },
] as const;

const statusClassNames: Record<string, string> = {
  ACTIVE: "is-active",
  REVIEW_PENDING: "is-pending",
  REJECTED: "is-rejected",
  CANCELLED: "is-cancelled",
  COMPLETED: "is-completed",
};

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

const cancelReasonLabels: Record<string, string> = {
  POLICY_MISMATCH: "정책 기준 불일치",
  PRODUCT_UNAVAILABLE: "상품 판매 불가",
  INVALID_PERIOD: "프로모션 기간 오류",
  CANCELLED_BY_SELLER: "판매자 요청 취소",
  ADMIN_REJECTED: "관리자 반려",
};

const PROMOTIONS_PER_PAGE = 5;
const registeredStatuses = new Set(["ACTIVE", "COMPLETED"]);

export default function MyPromotionsPage() {
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);

  useEffect(() => {
    void getMyPromotions().then(setPromotions);
  }, []);

  const totalFee = useMemo(
    () => promotions.reduce((total, promotion) => total + Number(promotion.promotionFee || 0), 0),
    [promotions],
  );

  const summaryItems = [
    { icon: summaryAllIcon, label: "전체", value: `${promotions.length}건` },
    ...summaryStatusItems.map(({ icon, label, status }) => ({
      icon,
      label,
      value: `${promotions.filter((promotion) => promotion.status === status).length}건`,
    })),
    { icon: summaryCostIcon, label: "총 비용", value: `${totalFee.toLocaleString("ko-KR")}원` },
  ];

  const pageCount = Math.max(1, Math.ceil(promotions.length / PROMOTIONS_PER_PAGE));
  const paginatedPromotions = promotions.slice((currentPage - 1) * PROMOTIONS_PER_PAGE, currentPage * PROMOTIONS_PER_PAGE);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, pageCount));
  }, [pageCount]);

  return (
    <SiteLayout>
      <section className="my-promotions-page" aria-labelledby="my-promotions-title">
        <header>
          <div className="promotion-title-row">
            <span aria-hidden="true" />
            <h1 id="my-promotions-title">나의 프로모션 보기</h1>
            <button
              type="button"
              className="promotion-guideline-button"
              aria-label="프로모션 사용 가이드라인 보기"
              onClick={() => setIsGuidelineOpen(true)}
            >
              <img src={guidelineIcon} alt="" aria-hidden="true" />
            </button>
          </div>
          <p>등록한 프로모션의 상태, 노출 기간, 비용 정보를 확인합니다.</p>
        </header>

        <div className="promotion-summary-strip" aria-label="프로모션 요약">
          {summaryItems.map((item) => (
            <span key={item.label} className={item.label === "총 비용" ? "is-total-cost" : undefined}>
              <img src={item.icon} alt="" />
              <span className="promotion-summary-copy">
                {item.label} <strong>{item.value}</strong>
              </span>
            </span>
          ))}
        </div>

        <ul className="my-promotion-list" aria-label="나의 프로모션 목록">
          {paginatedPromotions.map((promotion) => (
            <li key={promotion.id} className="my-promotion-list-item">
              {isRegisteredPromotion(promotion.status) ? (
                <Link className="my-promotion-card-link" to={`/promotions/my/${promotion.id}`}>
                  <PromotionCard promotion={promotion} isClickable />
                </Link>
              ) : (
                <PromotionCard promotion={promotion} />
              )}
            </li>
          ))}
        </ul>

        {pageCount > 1 && (
          <nav className="my-promotion-pagination" aria-label="나의 프로모션 페이지">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={page === currentPage ? "is-active" : undefined}
                aria-current={page === currentPage ? "page" : undefined}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </nav>
        )}
      </section>
      {isGuidelineOpen && <PromotionGuidelineModal onClose={() => setIsGuidelineOpen(false)} />}
    </SiteLayout>
  );
}

function PromotionGuidelineModal({ onClose }: { onClose: () => void }) {
  return (
    <HeaderModal labelledBy="promotion-guideline-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-guideline-title">프로모션 사용 가이드라인</h2>
        <button type="button" aria-label="프로모션 사용 가이드라인 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>

      <div className="promotion-guideline-modal">
        <strong>등록 전 확인 사항</strong>
        <ul>
          <li>프로모션 상품명, 설명, 기간, 비용을 확인한 뒤 등록해주세요.</li>
          <li>심사 중인 프로모션은 검토가 완료되기 전까지 실제 노출되지 않습니다.</li>
          <li>진행 중 또는 기간 만료 상태의 프로모션은 상세 페이지에서 내용을 확인할 수 있습니다.</li>
          <li>취소/반려 사유가 있는 경우 보완 후 다시 등록해주세요.</li>
        </ul>
      </div>
    </HeaderModal>
  );
}

function PromotionCard({ promotion, isClickable = false }: { promotion: GetPromotionResponse; isClickable?: boolean }) {
  return (
    <article className={`my-promotion-card${isClickable ? " is-clickable" : ""}`}>
      <div className="my-promotion-card-top">
        <img className="my-promotion-card-icon" src={promotionTagIcon} alt="" />
        <div className="my-promotion-card-copy">
          <h2>{promotion.title}</h2>
          <p>{promotion.description}</p>
        </div>
        <div className="my-promotion-card-header">
          <span>{formatPromotionType(promotion.type)}</span>
          <strong className={statusClassNames[promotion.status] ?? "is-default"}>{formatPromotionStatus(promotion.status)}</strong>
        </div>
      </div>
      <section className="my-promotion-meta-section" aria-label={`${promotion.title} 프로모션 상세 정보`}>
        <dl>
          <div className="is-product">
            <dd>상품 명 : {promotion.productId}</dd>
          </div>
          <div className="is-fee">
            <dd>비용 : {Number(promotion.promotionFee).toLocaleString("ko-KR")}원</dd>
          </div>
          <div className="is-detail">
            <dt>
              <img src={detailReasonIcon} alt="" />
              취소/반려 사유
            </dt>
            <dd>{formatCancelReason(promotion.cancelReason)}</dd>
          </div>
          <div className="is-detail">
            <dt>
              <img src={detailCalendarIcon} alt="" />
              프로모션 기간
            </dt>
            <dd>
              {formatDate(promotion.startAt)} - {formatDate(promotion.endAt)}
            </dd>
          </div>
          <div className="is-detail">
            <dt>
              <img src={detailCalendarIcon} alt="" />
              생성일
            </dt>
            <dd>{formatDate(promotion.createdAt)}</dd>
          </div>
          <div className="is-detail">
            <dt>
              <img src={detailEditIcon} alt="" />
              수정일
            </dt>
            <dd>{formatDate(promotion.updatedAt)}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}

function isRegisteredPromotion(status: string): boolean {
  return registeredStatuses.has(status);
}

function formatPromotionType(type: string): string {
  return typeLabels[type] ?? type;
}

function formatPromotionStatus(status: string | null): string {
  if (!status) return "-";
  return statusLabels[status] ?? status;
}

function formatCancelReason(reason: string | null): string {
  if (!reason) return "-";
  return cancelReasonLabels[reason] ?? reason;
}

function formatDate(value: string | null): string {
  if (!value) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value)).replace(/\.$/, "");
}
