import type {
  GetPromotionPerformanceApiResponse,
  GetPromotionPerformanceResponse,
} from "../types/promotionPerformance";
import { requestPromotionJson } from "../../api/promotionApiClient";

export async function getPromotionPerformance(promotionId: string): Promise<GetPromotionPerformanceResponse> {
  // GetPromotionPerformanceHandler: GET /v1/promotions/{id}/performance
  const response = await requestPromotionJson<GetPromotionPerformanceApiResponse>(
    `/v1/promotions/${encodeURIComponent(promotionId)}/performance`,
  );
  return {
    promotionId: response.promotionId,
    itemId: response.itemId,
    itemType: response.itemType,
    itemName: response.itemName,
    promotionPeriod: response.promotionPeriod,
    comparedPeriod: response.comparedPeriod,
    dailyPerformances: response.dailyPerformances ?? [],
  };
}
