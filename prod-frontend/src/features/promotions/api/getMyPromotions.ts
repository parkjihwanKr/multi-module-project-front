import type { GetPromotionResponse } from "../types";

import { requestPromotionJson } from "./promotionApiClient";

const MY_PROMOTIONS_PAGE_SIZE = 20;

export type PromotionApiItem = {
  id: string;
  targetType: string;
  targetId: string;
  targetName: string | null;
  userSub: string;
  type: string;
  status: string;
  previousStatus: string | null;
  cancelReason: string | null;
  title: string;
  description: string;
  promotionFee: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type PromotionPage = {
  items: PromotionApiItem[];
  nextCursor: string | null;
  hasMore: boolean;
};

/** 백엔드 cursor 페이지를 현재 번호형 목록 UI에서 사용할 전체 목록으로 변환한다. */
export async function getMyPromotions(status?: string): Promise<GetPromotionResponse[]> {
  const promotions: GetPromotionResponse[] = [];
  let cursor: string | null = null;

  do {
    const page: PromotionPage = await requestPromotionJson<PromotionPage>("/v1/promotions/my", {
      searchParams: { cursor, size: MY_PROMOTIONS_PAGE_SIZE, status },
    });
    promotions.push(...(page.items ?? []).map(toPromotionResponse));
    cursor = page.hasMore ? page.nextCursor : null;
  } while (cursor);

  return promotions;
}

export async function getMyPromotionPage(
  cursor: string | null,
  status: string,
): Promise<{ items: GetPromotionResponse[]; nextCursor: string | null; hasMore: boolean }> {
  const page = await requestPromotionJson<PromotionPage>("/v1/promotions/my", {
    searchParams: { cursor, size: MY_PROMOTIONS_PAGE_SIZE, status },
  });
  return {
    items: (page.items ?? []).map(toPromotionResponse),
    nextCursor: page.nextCursor,
    hasMore: page.hasMore,
  };
}

export function toPromotionResponse(item: PromotionApiItem): GetPromotionResponse {
  return {
    ...item,
    // 기존 화면의 productId 표기는 프로모션 대상 ID를 의미한다.
    productId: item.targetId,
  };
}
