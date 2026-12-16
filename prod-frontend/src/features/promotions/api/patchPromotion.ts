import type { GetPromotionResponse } from "../types";
import { toPromotionResponse } from "./getMyPromotions";
import { requestPromotionJson } from "./promotionApiClient";

export type PatchPromotionRequest = {
  cancelReason?: string;
  description?: string;
  endAt?: string;
  promotionFee?: string;
  startAt?: string;
  status:
    | "DRAFT_SUBMITTED"
    | "DRAFT_REJECTED"
    | "FINALS_REQUESTER_REJECTED"
    | "FINALS_ADMIN_REJECTED";
  title?: string;
};

type PatchPromotionApiResponse = Omit<GetPromotionResponse, "productId"> & { targetId: string };

export async function patchPromotion(
  promotionId: string,
  request: PatchPromotionRequest,
): Promise<GetPromotionResponse> {
  const response = await requestPromotionJson<PatchPromotionApiResponse>(`/v1/promotions/${promotionId}`, {
    body: request,
    method: "PATCH",
  });

  return toPromotionResponse(response);
}
