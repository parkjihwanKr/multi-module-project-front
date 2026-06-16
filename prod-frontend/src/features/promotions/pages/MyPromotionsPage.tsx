import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import detailCalendarIcon from "../../../asset/icon/promotion/detail-calendar.svg";
import detailEditIcon from "../../../asset/icon/promotion/detail-edit.svg";
import detailReasonIcon from "../../../asset/icon/promotion/detail-reason.svg";
import promotionTagIcon from "../../../asset/icon/promotion/promotion-tag.svg";
import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryCostIcon from "../../../asset/icon/promotion/summary-cost.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRejectedIcon from "../../../asset/icon/promotion/summary-rejected.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { deletePromotion as requestDeletePromotion } from "../api/deletePromotion";
import { getMyPromotions } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

const statusLabels: Record<string, string> = {
  REQUESTED: "초안 전달",
  PAYMENT_PENDING: "결제 대기 중",
  SCHEDULED: "예정",
  ACTIVE: "진행 중",
  ENDED: "기간 종료",
  REJECTED: "초안 거절",
};

const summaryStatusItems = [
  { icon: summaryRequestedIcon, label: "초안 전달", status: "REQUESTED" },
  { icon: summaryPaymentPendingIcon, label: "결제 대기 중", status: "PAYMENT_PENDING" },
  { icon: summaryScheduledIcon, label: "예정", status: "SCHEDULED" },
  { icon: summaryActiveIcon, label: "진행 중", status: "ACTIVE" },
  { icon: summaryEndedIcon, label: "기간 종료", status: "ENDED" },
  { icon: summaryRejectedIcon, label: "초안 거절", status: "REJECTED" },
] as const;

const statusClassNames: Record<string, string> = {
  REQUESTED: "is-requested",
  PAYMENT_PENDING: "is-payment-pending",
  SCHEDULED: "is-scheduled",
  ACTIVE: "is-active",
  ENDED: "is-ended",
  REJECTED: "is-rejected",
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
const registeredStatuses = new Set(["SCHEDULED", "ACTIVE", "ENDED"]);
const editableStatuses = new Set(["REQUESTED", "REJECTED"]);
const deletableStatuses = new Set(["REQUESTED", "PAYMENT_PENDING", "REJECTED"]);
const refundableStatuses = new Set(["SCHEDULED", "ACTIVE"]);

export default function MyPromotionsPage() {
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GetPromotionResponse | null>(null);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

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

  const openDeleteConfirm = (promotion: GetPromotionResponse) => {
    setDeleteErrorMessage("");
    setDeleteTarget(promotion);
  };

  const closeDeleteConfirm = () => {
    if (isDeleting) return;
    setDeleteTarget(null);
    setDeleteErrorMessage("");
  };

  const confirmDeletePromotion = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    setDeleteErrorMessage("");

    try {
      await requestDeletePromotion(deleteTarget.id);
      setPromotions((items) => items.filter((promotion) => promotion.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      setDeleteErrorMessage("프로모션 삭제에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsDeleting(false);
    }
  };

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
              <PromotionCard promotion={promotion} onDelete={openDeleteConfirm} />
            </li>
          ))}
        </ul>

        {pageCount > 1 && (
          <Pagination
            ariaLabel="나의 프로모션 페이지 이동"
            currentPage={currentPage}
            totalPages={pageCount}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      {isGuidelineOpen && <PromotionGuidelineModal onClose={() => setIsGuidelineOpen(false)} />}
      {deleteTarget && (
        <PromotionConfirmModal
          confirmLabel={isDeleting ? "삭제 중" : "예"}
          labelledBy="promotion-delete-confirm-title"
          message={`정말로 '${deleteTarget.title}'을 삭제하시겠습니까?`}
          title="프로모션 삭제"
          errorMessage={deleteErrorMessage}
          isConfirmDisabled={isDeleting}
          onCancel={closeDeleteConfirm}
          onConfirm={() => void confirmDeletePromotion()}
        />
      )}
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
        <strong>등록 후 확인 사항</strong>
        <ul>
          <li>프로모션 상품명, 설명, 기간, 비용을 확인하고 등록하세요.</li>
          <li>초안 전달 상태와 거절 상태의 프로모션은 수정할 수 있습니다.</li>
          <li>초안 전달, 결제 대기, 거절 상태의 프로모션은 삭제할 수 있습니다.</li>
          <li>예정 중은 결제가 끝났지만 시작일이 아직 오지 않은 상태입니다.</li>
          <li>예정 중 또는 진행 중 상태에서는 환불 요청을 접수할 수 있습니다.</li>
          <li>진행 중 환불은 이미 노출된 기간을 제외한 잔여 기간 기준으로 검토됩니다.</li>
        </ul>
      </div>
    </HeaderModal>
  );
}

type PromotionConfirmModalProps = {
  confirmLabel?: string;
  errorMessage?: string;
  isConfirmDisabled?: boolean;
  labelledBy: string;
  message: string;
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
};

function PromotionConfirmModal({
  confirmLabel = "예",
  errorMessage,
  isConfirmDisabled = false,
  labelledBy,
  message,
  title,
  onCancel,
  onConfirm,
}: PromotionConfirmModalProps) {
  return (
    <HeaderModal labelledBy={labelledBy} onClose={onCancel}>
      <header className="header-modal-header">
        <h2 id={labelledBy}>{title}</h2>
        <button type="button" aria-label={`${title} 모달 닫기`} onClick={onCancel}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-confirm-modal">
        <p>{message}</p>
        {errorMessage && <span role="alert">{errorMessage}</span>}
        <div className="promotion-confirm-actions">
          <button type="button" disabled={isConfirmDisabled} onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button type="button" disabled={isConfirmDisabled} onClick={onCancel}>
            아니오
          </button>
        </div>
      </div>
    </HeaderModal>
  );
}

type PromotionCardProps = {
  promotion: GetPromotionResponse;
  onDelete: (promotion: GetPromotionResponse) => void;
};

function PromotionCard({ promotion, onDelete }: PromotionCardProps) {
  const canViewDetail = isRegisteredPromotion(promotion.status);
  const canEdit = editableStatuses.has(promotion.status);
  const canDelete = deletableStatuses.has(promotion.status);
  const canRefund = refundableStatuses.has(promotion.status);

  return (
    <article className="my-promotion-card">
      <div className="my-promotion-card-top">
        <img className="my-promotion-card-icon" src={promotionTagIcon} alt="" />
        <div className="my-promotion-card-copy">
          <h2>
            <Link to={`/products/${promotion.productId}`}>{promotion.title}</Link>
          </h2>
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
              취소/거절 사유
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
      <div className="my-promotion-actions" aria-label={`${promotion.title} 작업`}>
        {canViewDetail && (
          <Link className="my-promotion-action-link" to={`/promotions/my/${promotion.id}`}>
            상세
          </Link>
        )}
        {canEdit && (
          <Link className="my-promotion-action-link" to={`/promotions/my/${promotion.id}/edit`}>
            수정
          </Link>
        )}
        {canRefund && (
          <Link className="my-promotion-action-link is-refund" to={`/promotions/my/${promotion.id}/refund`}>
            환불
          </Link>
        )}
        {canDelete && (
          <button type="button" className="is-deleted" onClick={() => onDelete(promotion)}>
            삭제
          </button>
        )}
      </div>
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
  })
    .format(new Date(value))
    .replace(/\.$/, "");
}
