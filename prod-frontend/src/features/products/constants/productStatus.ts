const PRODUCT_STATUS_LABELS: Record<string, string> = {
  ON_SALE: "판매중",
  SOLD_OUT: "품절",
  STOPPED: "판매 중지",
  HIDDEN: "비공개",
  UNKNOWN: "상태 미확인",
};

export function formatProductStatus(status: string) {
  return PRODUCT_STATUS_LABELS[status] ?? status;
}
