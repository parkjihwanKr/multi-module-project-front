import type { GetPromotionResponse } from "../types";
import { patchMockPromotion } from "./getMyPromotions";
import { requestPromotionJson } from "./promotionApiClient";

export type PatchPromotionRequest = {
  cancelReason?: string;
  description?: string;
  endAt?: string;
  promotionFee?: string;
  startAt?: string;
  status?: string;
  title?: string;
};

type PatchPromotionApiResponse = GetPromotionResponse | { data?: GetPromotionResponse };

export async function patchPromotion(
  promotionId: string,
  request: PatchPromotionRequest,
): Promise<GetPromotionResponse> {
  try {
    const response = await requestPromotionJson<PatchPromotionApiResponse>(`/v1/promotions/${promotionId}`, {
      body: request,
      method: "PATCH",
    });

    return unwrapPromotionResponse(response);
  } catch {
    const updatedPromotion = patchMockPromotion(promotionId, request);

    if (!updatedPromotion) {
      throw new Error("Promotion not found");
    }

    return updatedPromotion;
  }
}

function unwrapPromotionResponse(response: PatchPromotionApiResponse): GetPromotionResponse {
  if ("data" in response && response.data) {
    return response.data;
  }

  return response as GetPromotionResponse;
}
