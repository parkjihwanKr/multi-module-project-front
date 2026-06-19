import { requestPromotionJson } from "./promotionApiClient";

export async function deletePromotion(promotionId: string): Promise<void> {
  await requestPromotionJson<void>(`/v1/promotions/${promotionId}`, {
    method: "DELETE",
  });
}
