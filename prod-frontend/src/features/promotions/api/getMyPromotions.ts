import type { GetPromotionResponse } from "../types";

const myPromotions: GetPromotionResponse[] = [
  {
    id: "promotion-001",
    productId: "daily-hoodie",
    userSub: "seller-sub-001",
    type: "MAIN_BANNER",
    status: "ACTIVE",
    previousStatus: "REVIEW_PENDING",
    cancelReason: null,
    title: "데일리 후드 기획전",
    description: "가볍게 입기 좋은 데일리 후드 상품을 메인 영역에 노출합니다.",
    promotionFee: "49000",
    startAt: "2026-06-01T00:00:00Z",
    endAt: "2026-06-30T14:59:59Z",
    createdAt: "2026-05-28T06:10:00Z",
    updatedAt: "2026-06-01T00:00:00Z",
    deletedAt: null,
  },
  {
    id: "promotion-002",
    productId: "mood-lamp",
    userSub: "seller-sub-001",
    type: "CATEGORY_FEATURED",
    status: "REQUESTED",
    previousStatus: null,
    cancelReason: null,
    title: "무드 램프 추천 노출",
    description: "리빙 카테고리 추천 슬롯에 무드 램프 상품을 노출합니다.",
    promotionFee: "29000",
    startAt: "2026-06-10T00:00:00Z",
    endAt: "2026-06-24T14:59:59Z",
    createdAt: "2026-06-02T02:30:00Z",
    updatedAt: "2026-06-02T02:30:00Z",
    deletedAt: null,
  },
  {
    id: "promotion-003",
    productId: "mini-speaker",
    userSub: "seller-sub-001",
    type: "SEARCH_BOOST",
    status: "REJECTED",
    previousStatus: "REVIEW_PENDING",
    cancelReason: "POLICY_MISMATCH",
    title: "미니 스피커 검색 부스트",
    description: "검색 결과 상단 노출을 요청했으나 상품 설명 보완이 필요합니다.",
    promotionFee: "19000",
    startAt: "2026-05-20T00:00:00Z",
    endAt: "2026-06-05T14:59:59Z",
    createdAt: "2026-05-18T03:20:00Z",
    updatedAt: "2026-05-19T08:40:00Z",
    deletedAt: null,
  },
  {
    id: "promotion-004",
    productId: "linen-shirt",
    userSub: "seller-sub-001",
    type: "CATEGORY_FEATURED",
    status: "ENDED",
    previousStatus: "ACTIVE",
    cancelReason: null,
    title: "린넨 셔츠 여름 추천",
    description: "여름 카테고리 추천 영역에 린넨 셔츠 상품을 노출했습니다.",
    promotionFee: "39000",
    startAt: "2026-05-01T00:00:00Z",
    endAt: "2026-05-31T14:59:59Z",
    createdAt: "2026-04-25T05:10:00Z",
    updatedAt: "2026-06-01T00:00:00Z",
    deletedAt: null,
  },
  {
    id: "promotion-005",
    productId: "hand-cream",
    userSub: "seller-sub-001",
    type: "MAIN_BANNER",
    status: "SCHEDULED",
    previousStatus: "REVIEW_PENDING",
    cancelReason: null,
    title: "핸드크림 메인 배너",
    description: "판매자 요청으로 메인 배너 프로모션 등록을 취소했습니다.",
    promotionFee: "49000",
    startAt: "2026-06-05T00:00:00Z",
    endAt: "2026-06-20T14:59:59Z",
    createdAt: "2026-05-29T04:20:00Z",
    updatedAt: "2026-05-30T07:00:00Z",
    deletedAt: null,
  },
  {
    id: "promotion-006",
    productId: "desk-mat",
    userSub: "seller-sub-001",
    type: "SEARCH_BOOST",
    status: "ACTIVE",
    previousStatus: "REVIEW_PENDING",
    cancelReason: null,
    title: "데스크 매트 검색 부스트",
    description: "검색 결과 상단 영역에서 데스크 매트 상품을 노출합니다.",
    promotionFee: "19000",
    startAt: "2026-06-03T00:00:00Z",
    endAt: "2026-06-18T14:59:59Z",
    createdAt: "2026-06-01T09:10:00Z",
    updatedAt: "2026-06-02T01:00:00Z",
    deletedAt: null,
  },
];

export async function getMyPromotions(): Promise<GetPromotionResponse[]> {
  return Promise.resolve(myPromotions);
}

export function findMockPromotion(promotionId: string): GetPromotionResponse | null {
  return myPromotions.find((promotion) => promotion.id === promotionId) ?? null;
}

export function patchMockPromotion(
  promotionId: string,
  patch: Partial<GetPromotionResponse>,
): GetPromotionResponse | null {
  const promotion = findMockPromotion(promotionId);

  if (!promotion) {
    return null;
  }

  Object.assign(promotion, patch, { updatedAt: new Date().toISOString() });
  return promotion;
}

export function softDeleteMockPromotion(promotionId: string): void {
  const promotion = findMockPromotion(promotionId);

  if (!promotion) {
    return;
  }

  Object.assign(promotion, {
    deletedAt: new Date().toISOString(),
    previousStatus: promotion.status,
    status: "ENDED",
    updatedAt: new Date().toISOString(),
  });
}
