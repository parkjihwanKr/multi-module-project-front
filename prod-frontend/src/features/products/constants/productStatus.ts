const PRODUCT_STATUS_LABELS: Record<string, string> = {
  REVIEW_PENDING: "심사 대기",
  DRAFT: "초안",
  ACTIVE: "등록 완료",
  REVIEW_REJECTED: "심사 반려",
  REJECTED: "반려",
  APPROVED: "승인 완료",
  COMING_SOON: "판매 예정",
  SOFT_DELETED: "삭제됨",
  DELETED: "삭제됨",
  PAYMENT_PENDING: "결제 대기",
  REGISTRATION_PENDING: "등록 대기",
  ON_SALE: "판매중",
  SOLD_OUT: "품절",
  TEMPORARILY_SOLD_OUT: "임시 품절",
  SALE_ENDED: "판매 종료",
  STOPPED: "판매 중지",
  HIDDEN: "비공개",
  UNKNOWN: "상태 미확인",
};

export function formatProductStatus(status: string) {
  return PRODUCT_STATUS_LABELS[status.trim().toUpperCase()] ?? "상태 미확인";
}
