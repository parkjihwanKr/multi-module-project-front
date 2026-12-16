export type PromotionPeriodPerformance = {
  startedAt: string;
  endedAt: string;
  viewCount: number;
  orderCount: number;
};

export type PromotionComparedPerformance = PromotionPeriodPerformance & {
  increasedViewCount: number;
  increasedOrderCount: number;
  increasedViewRate: string | null;
  increasedOrderRate: string | null;
};

export type PromotionDailyPerformance = { date: string; viewCount: number; orderCount: number };

/** GetPromotionPerformanceHandler의 StandardResponse.data 계약. */
export type GetPromotionPerformanceApiResponse = {
  promotionId: string;
  itemId: string;
  itemType: string;
  itemName: string;
  promotionPeriod: PromotionPeriodPerformance;
  comparedPeriod: PromotionComparedPerformance;
  dailyPerformances: PromotionDailyPerformance[];
};

/** 결과 분석 화면에서 사용하는 정규화된 성과 응답. */
export type GetPromotionPerformanceResponse = GetPromotionPerformanceApiResponse;
