import type { DomainStatus, PromotionStatus } from "../types/status";

export type StatusTone = "pending" | "review" | "approved" | "active" | "warning" | "rejected" | "ended" | "info" | "neutral";
export type StatusPresentation = { label: string; tone: StatusTone };

const statusPresentations: Partial<Record<DomainStatus, StatusPresentation>> = {
  PAYMENT_CONFIRMING: { label: "결제 확인 중", tone: "info" },
  FULFILLMENT_REQUESTED: { label: "출고 준비 중", tone: "info" },
  PAYMENT_PENDING: { label: "결제 대기", tone: "pending" },
  PAYMENT_COMPLETE: { label: "결제 완료", tone: "approved" },
  PAYMENT_CONFIRMED: { label: "결제 확인", tone: "approved" },
  DRAFT_SUBMITTED: { label: "초안 제출", tone: "review" },
  DRAFT_REJECTED: { label: "초안 반려", tone: "rejected" },
  DRAFT_ADMIN_APPROVED: { label: "관리자 초안 승인", tone: "approved" },
  DRAFT_ILLUSTRATOR_APPROVED: { label: "제작자 초안 승인", tone: "approved" },
  DRAFT_APPROVED: { label: "초안 승인", tone: "approved" },
  FINALS_PENDING: { label: "최종 이미지 제출 대기", tone: "pending" },
  FINALS_REQUESTER_PENDING: { label: "요청자 최종 승인 대기", tone: "review" },
  REQUESTER_APPROVED: { label: "요청자 최종 승인", tone: "approved" },
  FINALS_REQUESTER_REJECTED: { label: "요청자 최종안 반려", tone: "rejected" },
  FINALS_ADMIN_REJECTED: { label: "관리자 최종안 반려", tone: "rejected" },
  IMAGE_SUBMITTED: { label: "이미지 제출", tone: "info" },
  FINAL_PENDING: { label: "최종안 대기", tone: "pending" },
  FINAL_SUBMIT: { label: "최종안 제출", tone: "info" },
  FINAL_ADMIN_APPROVED: { label: "관리자 최종안 승인", tone: "approved" },
  FINAL_OWNER_APPROVED: { label: "요청자 최종안 승인", tone: "approved" },
  FINAL_REJECTED: { label: "최종안 반려", tone: "rejected" },
  REVIEW_PENDING: { label: "심사 대기", tone: "review" },
  REGISTRATION_PENDING: { label: "등록 대기", tone: "pending" },
  PENDING: { label: "처리 대기", tone: "pending" },
  APPROVED: { label: "승인", tone: "approved" },
  DRAFT: { label: "초안", tone: "neutral" },
  PUBLISHED: { label: "공개", tone: "approved" },
  HIDDEN: { label: "비공개", tone: "neutral" },
  NONE: { label: "해당 없음", tone: "neutral" },
  PROCESSING: { label: "처리 중", tone: "info" },
  ACTIVE: { label: "진행 중", tone: "active" },
  ON_SALE: { label: "판매 중", tone: "active" },
  COMING_SOON: { label: "판매 예정", tone: "info" },
  SALE_ENDED: { label: "판매 종료", tone: "ended" },
  SOLD_OUT: { label: "품절", tone: "warning" },
  ENDED: { label: "기간 종료", tone: "ended" },
  COMPLETED: { label: "완료", tone: "approved" },
  CONFIRMED: { label: "확정", tone: "approved" },
  PAID: { label: "결제 완료", tone: "approved" },
  SHIPPING: { label: "배송 중", tone: "info" },
  PREPARE: { label: "주문 준비", tone: "pending" },
  REFUNDING: { label: "환불 진행", tone: "warning" },
  REFUNDED: { label: "환불 완료", tone: "neutral" },
  CANCELLED: { label: "취소", tone: "neutral" },
  CANCELED: { label: "취소", tone: "neutral" },
  REJECTED: { label: "반려", tone: "rejected" },
  DELETED: { label: "삭제", tone: "neutral" },
  REGISTERED: { label: "등록", tone: "info" },
  CLOSED: { label: "종료", tone: "ended" },
  AUTHORIZED: { label: "결제 승인", tone: "approved" },
  SUCCEEDED: { label: "결제 성공", tone: "approved" },
  PG_FAILED: { label: "결제사 실패", tone: "rejected" },
  FAILED: { label: "실패", tone: "rejected" },
  DELIVERED: { label: "발송 완료", tone: "approved" },
  PARTIAL_FAILED: { label: "일부 발송 실패", tone: "warning" },
  OWNED: { label: "보유", tone: "approved" },
  REVOKED: { label: "회수", tone: "rejected" },
  HELD: { label: "예약 보류", tone: "warning" },
  CONSUMED: { label: "사용 완료", tone: "approved" },
  RELEASED: { label: "예약 해제", tone: "neutral" },
  EXPIRED: { label: "만료", tone: "ended" },
};

const legacyStatusCodes: Record<string, DomainStatus> = {
  REQUESTED: "DRAFT_SUBMITTED", IN_PROGRESS: "ACTIVE", SCHEDULED: "COMING_SOON",
  IMAGE_REJECTED: "FINALS_ADMIN_REJECTED", PUBLISHED: "ACTIVE", APPROVED: "COMPLETED",
};

const legacyPromotionStatusCodes: Record<string, PromotionStatus> = {
  REQUESTED: "DRAFT_SUBMITTED", REVIEW_PENDING: "DRAFT_SUBMITTED", IN_PROGRESS: "ACTIVE",
  SCHEDULED: "COMING_SOON", PAYMENT_COMPLETE: "FINALS_PENDING",
  IMAGE_SUBMITTED: "FINALS_REQUESTER_PENDING", REJECTED: "DRAFT_REJECTED",
};

export function normalizeStatus(status: string | null | undefined): string {
  const normalized = status?.trim().toUpperCase() ?? "";
  return legacyStatusCodes[normalized] ?? normalized;
}

export function normalizePromotionStatus(status: string | null | undefined): PromotionStatus {
  const normalized = status?.trim().toUpperCase() ?? "";
  return legacyPromotionStatusCodes[normalized] ?? normalized as PromotionStatus;
}

export function getStatusPresentation(status: string | null | undefined): StatusPresentation {
  const normalized = normalizeStatus(status);
  return statusPresentations[normalized as DomainStatus]
    ?? { label: status?.trim() || "처리 대기", tone: "neutral" };
}

export const promotionStatusLabels: Record<PromotionStatus, string> = Object.fromEntries(
  ([
    "PAYMENT_PENDING", "DRAFT_SUBMITTED", "FINALS_PENDING", "FINALS_REQUESTER_PENDING",
    "REQUESTER_APPROVED", "FINALS_REQUESTER_REJECTED", "FINALS_ADMIN_REJECTED",
    "DRAFT_REJECTED", "COMING_SOON", "ACTIVE", "CANCELLED", "ENDED", "DELETED",
    "PAYMENT_COMPLETE", "IMAGE_SUBMITTED",
  ] as PromotionStatus[]).map((status) => [status, getStatusPresentation(status).label]),
) as Record<PromotionStatus, string>;
