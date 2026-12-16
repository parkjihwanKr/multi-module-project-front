import { Link } from "react-router-dom";
import detailCalendarIcon from "../../../asset/icon/promotion/detail-calendar.svg";
import detailCancelReasonIcon from "../../../asset/icon/promotion/detail-cancel-reason.svg";
import detailEditIcon from "../../../asset/icon/promotion/detail-edit.svg";
import promotionTagIcon from "../../../asset/icon/promotion/promotion-tag.svg";
import StatusBadge from "../../../components/StatusBadge";
import { normalizePromotionStatus } from "../../../constants/status";
import {
  cancelReasonLabels,
  deletableStatuses,
  editableStatuses,
  promotionTypeLabels,
  refundableStatuses,
  registeredStatuses,
} from "../constants/promotionDisplay";
import type { GetPromotionResponse } from "../types";
import type { PromotionStatus } from "../../../types/status";

type MyPromotionCardProps = {
  promotion: GetPromotionResponse;
  onDelete: (promotion: GetPromotionResponse) => void;
};

export default function MyPromotionCard({ promotion, onDelete }: MyPromotionCardProps) {
  const status = normalizePromotionStatus(promotion.status);
  const canViewDetail = registeredStatuses.has(status);
  const canEdit = editableStatuses.has(status);
  const canDelete = deletableStatuses.has(status);
  const canRefund = refundableStatuses.has(status);
  const promotionTypeBadgeClass = `promotion-type-badge promotion-type-badge--${promotion.type.toLowerCase().replaceAll("_", "-")}`;

  return <article className="my-promotion-card">
    <div className="my-promotion-card-top">
      <div className="my-promotion-card-title-group">
        <img className="my-promotion-card-icon" src={promotionTagIcon} alt="" />
        <h2>{promotion.targetType === "PRODUCT" ? <Link to={`/products/${promotion.productId}`}>{promotion.title}</Link> : promotion.title}</h2>
      </div>
      <div className="my-promotion-card-header"><span className={promotionTypeBadgeClass}>{promotionTypeLabels[promotion.type] ?? promotion.type}</span><StatusBadge status={status} /></div>
    </div>
    <section className="my-promotion-meta-section" aria-label={`${promotion.title} 프로모션 상세 정보`}>
      <dl>
        <div className="is-product"><dd>상품 명 : {promotion.targetName ?? promotion.productId}</dd></div>
        <div className="is-fee"><dd>비용 : {Number(promotion.promotionFee).toLocaleString("ko-KR")}원</dd></div>
        <Detail icon={detailCalendarIcon} label="프로모션 기간" value={`${formatDate(promotion.startAt)} - ${formatDate(promotion.endAt)}`} />
        <Detail icon={detailCalendarIcon} label="생성일" value={formatDate(promotion.createdAt)} />
        <Detail icon={detailEditIcon} label="수정일" value={formatDate(promotion.updatedAt)} />
        <Detail icon={detailCancelReasonIcon} label="취소/거절 사유" value={promotion.cancelReason ? cancelReasonLabels[promotion.cancelReason] ?? promotion.cancelReason : "-"} />
      </dl>
    </section>
    <div className="my-promotion-actions" aria-label={`${promotion.title} 작업`}>
      <Link className="my-promotion-action-link" to={`/promotions/my/${promotion.id}`}>조회</Link>
      {canDelete ? <button type="button" className="my-promotion-action-link is-deleted" onClick={() => onDelete(promotion)}>삭제</button> : null}
      {status === "PAYMENT_PENDING" ? <Link className="my-promotion-action-link is-approve" to={`/checkout?promotionId=${encodeURIComponent(promotion.id)}`}>결제</Link> : null}
      {canViewDetail ? <Link className="my-promotion-action-link" to={`/promotions/my/${promotion.id}`}>상세</Link> : null}
      {canEdit ? <Link className="my-promotion-action-link" to={`/promotions/my/${promotion.id}/edit`}>수정</Link> : null}
      {canRefund ? <Link className="my-promotion-action-link is-refund" to={`/promotions/my/${promotion.id}/refund`}>환불</Link> : null}
    </div>
  </article>;
}

function Detail({ icon, label, value }: { icon: string; label: string; value: string }) {
  return <div className="is-detail"><dt><img src={icon} alt="" />{label}</dt><dd>{value}</dd></div>;
}

function formatDate(value: string | null): string {
  if (!value) return "-";
  return new Intl.DateTimeFormat("ko-KR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value)).replace(/\.$/, "");
}
