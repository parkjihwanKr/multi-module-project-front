import { requestPromotionJson } from "./promotionApiClient";

export type PromotionSummaryItem = {
  id: string;
  targetType: string;
  targetId: string;
  targetName: string | null;
  userSub: string;
  type: string;
  status: string;
  title: string;
  description: string;
  promotionFee: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
};

export type PromotionSummaryPage = {
  items: PromotionSummaryItem[];
  nextCursor: string | null;
  hasMore: boolean;
};

export function getPromotionSummaryPage({ cursor, size = 20, status }: {
  cursor?: string | null;
  size?: number;
  status: string;
}): Promise<PromotionSummaryPage> {
  // API Gateway custom-domain mapping(v1/promotions) 뒤에 루트 경로(/)를 남긴다.
  return requestPromotionJson<PromotionSummaryPage>("/v1/promotions/", {
    searchParams: { cursor, size, status },
  });
}

/** 최종 이미지 제출 대상 목록은 GetPromotionSummaryPageHandler에 FINALS_PENDING만 요청한다. */
export function getFinalsPendingPromotionSummaryPage({ cursor, size = 20 }: {
  cursor?: string | null;
  size?: number;
}): Promise<PromotionSummaryPage> {
  return getPromotionSummaryPage({ cursor, size, status: "FINALS_PENDING" });
}

/** 초안 승인 목록은 GetPromotionSummaryPageHandler에 DRAFT_SUBMITTED만 요청한다. */
export function getDraftSubmittedPromotionSummaryPage({ cursor, size = 20 }: {
  cursor?: string | null;
  size?: number;
}): Promise<PromotionSummaryPage> {
  return getPromotionSummaryPage({ cursor, size, status: "DRAFT_SUBMITTED" });
}
