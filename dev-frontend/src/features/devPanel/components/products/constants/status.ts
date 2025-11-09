// src/features/product/constants/status.ts
export type ProductStatus =
    | "ON_SALE"
    | "REVIEW_PENDING"
    | "ADMIN_PENDING"
    | "DRAFT"
    | "DISABLED"
    | "SOLD_OUT"
    | "APPROVED"
    | "HIDDEN"
    | "DELETED";

export const STATUS_LABELS: Record<string, string> = {
  ON_SALE: "판매 중",
  REVIEW_PENDING: "검토 대기",
  ADMIN_PENDING: "관리자 승인 대기",
  DRAFT: "임시 저장",
  DISABLED: "비활성화",
  SOLD_OUT: "품절",
  APPROVED: "승인 완료",
  HIDDEN: "숨김",
  DELETED: "삭제됨",
};

/** 상태 코드 → 한글 라벨 (알 수 없는 코드는 보기 좋게 포맷) */
export function statusToLabel(status?: string | null): string {
  if (!status) return "—";
  const known = STATUS_LABELS[status];
  if (known) return known;

  // 폴백: UNDER_SCORE → 공백 치환 및 단어별 첫 글자 대문자
  const pretty = status
  .toLowerCase()
  .split("_")
  .map((s) => (s ? s[0].toUpperCase() + s.slice(1) : s))
  .join(" ");
  return pretty;
}

/** 셀렉트/필터 등에 쓰기 좋은 옵션 */
export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

// 상태 코드에 따른 배지 스타일(선택 사항)
export function statusBadgeClass(code?: string) {
  switch (code) {
    case "ON_SALE":
      return "bg-green-100 text-green-700 border-green-200";
    case "REVIEW_PENDING":
    case "ADMIN_PENDING":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "APPROVED":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "SOLD_OUT":
      return "bg-gray-200 text-gray-700 border-gray-300";
    case "DISABLED":
    case "HIDDEN":
      return "bg-gray-100 text-gray-600 border-gray-200";
    case "DELETED":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}