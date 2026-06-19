import type { GetPromotionPerformanceResponse } from "../types";
import { requestPromotionJson } from "./promotionApiClient";

const fallbackPerformance: GetPromotionPerformanceResponse = {
  promotionId: "promotion-004",
  itemId: "linen-shirt",
  itemType: "PRODUCT",
  itemName: "봄맞이 특별 할인",
  promotionPeriod: {
    startedAt: "2026-05-01T00:00:00Z",
    endedAt: "2026-05-31T23:59:59Z",
    viewCount: 12480,
    orderCount: 1248,
  },
  comparedPeriod: {
    startedAt: "2026-04-01T00:00:00Z",
    endedAt: "2026-04-30T23:59:59Z",
    viewCount: 9630,
    orderCount: 1001,
    increasedViewCount: 2850,
    increasedOrderCount: 247,
    increasedViewRate: "29.60",
    increasedOrderRate: "24.68",
  },
  dailyPerformances: [
    { date: "2026-05-01", viewCount: 780, orderCount: 72 },
    { date: "2026-05-05", viewCount: 1580, orderCount: 142 },
    { date: "2026-05-09", viewCount: 1720, orderCount: 168 },
    { date: "2026-05-13", viewCount: 2680, orderCount: 254 },
    { date: "2026-05-17", viewCount: 2050, orderCount: 196 },
    { date: "2026-05-21", viewCount: 2980, orderCount: 286 },
    { date: "2026-05-25", viewCount: 2760, orderCount: 265 },
    { date: "2026-05-29", viewCount: 3380, orderCount: 324 },
    { date: "2026-05-31", viewCount: 3180, orderCount: 307 },
  ],
};

export async function getPromotionPerformance(promotionId: string): Promise<GetPromotionPerformanceResponse> {
  try {
    return await requestPromotionJson<GetPromotionPerformanceResponse>(`/v1/promotions/${promotionId}/performance`);
  } catch {
    return { ...fallbackPerformance, promotionId };
  }
}
