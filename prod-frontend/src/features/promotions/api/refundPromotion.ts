import { softDeleteMockPromotion } from "./getMyPromotions";
import { requestPromotionJson } from "./promotionApiClient";

export async function refundPromotion(promotionId: string): Promise<void> {
  try {
    await requestPromotionJson<void>(`/v1/promotions/${promotionId}/soft-delete`, {
      method: "PATCH",
    });
  } catch {
    softDeleteMockPromotion(promotionId);
  }
}
