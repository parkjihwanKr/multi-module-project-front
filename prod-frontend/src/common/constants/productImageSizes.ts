export function roundImageSizeToTen(size: number): number {
  if (!Number.isFinite(size) || size <= 0) throw new Error("이미지 크기는 양수여야 합니다.");
  return Math.max(10, Math.round(size / 10) * 10);
}

// 목록의 기존 최대 높이, 상세의 최대 너비, 검수의 148px을 기준으로 정규화한다.
export const PRODUCT_IMAGE_SIZES = {
  thumbnail: roundImageSizeToTen(240),
  detail: roundImageSizeToTen(520),
  review: roundImageSizeToTen(148),
} as const;
