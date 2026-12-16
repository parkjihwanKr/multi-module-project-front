import summaryDraftRejectedIcon from "../../../asset/icon/promotion/summary-draft-rejected.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryFinalsPendingIcon from "../../../asset/icon/promotion/summary-finals-pending.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryPaymentCompleteIcon from "../../../asset/icon/promotion/summary-payment-complete.svg";
import summaryRejectedIcon from "../../../asset/icon/promotion/summary-rejected.svg";
import summaryRequesterApprovedIcon from "../../../asset/icon/promotion/summary-requester-approved.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import type { PromotionStatus, PromotionSummaryStatusItem } from "../types/myPromotions";
import { promotionStatusLabels } from "../../../constants/status";

export { promotionStatusLabels } from "../../../constants/status";

export const summaryStatusItems: PromotionSummaryStatusItem[] = [
  { icon: summaryRequestedIcon, label: promotionStatusLabels.DRAFT_SUBMITTED, status: "DRAFT_SUBMITTED" },
  { icon: summaryDraftRejectedIcon, label: promotionStatusLabels.DRAFT_REJECTED, status: "DRAFT_REJECTED" },
  { icon: summaryPaymentPendingIcon, label: promotionStatusLabels.PAYMENT_PENDING, status: "PAYMENT_PENDING" },
  { icon: summaryPaymentCompleteIcon, label: promotionStatusLabels.CANCELLED, status: "CANCELLED" },
  { icon: summaryFinalsPendingIcon, label: promotionStatusLabels.FINALS_PENDING, status: "FINALS_PENDING" },
  { icon: summaryFinalsPendingIcon, label: promotionStatusLabels.FINALS_REQUESTER_PENDING, status: "FINALS_REQUESTER_PENDING" },
  { icon: summaryRejectedIcon, label: promotionStatusLabels.FINALS_REQUESTER_REJECTED, status: "FINALS_REQUESTER_REJECTED" },
  { icon: summaryRequesterApprovedIcon, label: promotionStatusLabels.REQUESTER_APPROVED, status: "REQUESTER_APPROVED" },
  { icon: summaryRejectedIcon, label: promotionStatusLabels.FINALS_ADMIN_REJECTED, status: "FINALS_ADMIN_REJECTED" },
  { icon: summaryScheduledIcon, label: promotionStatusLabels.COMING_SOON, status: "COMING_SOON" },
  { icon: summaryEndedIcon, label: promotionStatusLabels.ENDED, status: "ENDED" },
];

export const promotionTypeLabels: Record<string, string> = {
  TIME_SALE: "타임세일",
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export const cancelReasonLabels: Record<string, string> = {
  USER_REQUESTED: "사용자 요청 취소",
  PAYMENT_FAILED_REQUIRED: "결제 실패로 인한 취소",
  REFUND_FAILED_REQUIRED: "환불 실패로 인한 취소",
  PRODUCT_UNAVAILABLE: "상품 판매 불가",
  PAYMENT_FAILED: "결제 실패",
  POLICY_VIOLATION: "정책 위반",
  ADMIN_REJECTED: "관리자 반려",
  ETC: "기타",
};

export const PROMOTIONS_PER_PAGE = 5;
export const registeredStatuses = new Set<PromotionStatus>(["COMING_SOON", "ACTIVE", "ENDED"]);
export const editableStatuses = new Set<PromotionStatus>([
  "DRAFT_SUBMITTED",
  "DRAFT_REJECTED",
  "FINALS_REQUESTER_REJECTED",
  "FINALS_ADMIN_REJECTED",
]);
export const deletableStatuses = new Set<PromotionStatus>(["ENDED", "CANCELLED"]);
export const refundableStatuses = new Set<PromotionStatus>(["COMING_SOON", "ACTIVE"]);
