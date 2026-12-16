import type { RegisterPromotionRequest } from "../types";
import { toRegisterPromotionApiPayload } from "../utils/registerPromotionPayload";
import { requestPromotionJson } from "./promotionApiClient";

export async function registerPromotion(
  request: RegisterPromotionRequest,
  { showSuccess = true, suppressErrorModal = false }: { showSuccess?: boolean; suppressErrorModal?: boolean } = {},
) {
  // API Gateway custom-domain mapping(v1/promotions) 뒤에 루트 경로(/)를 남긴다.
  return requestPromotionJson("/v1/promotions/", {
    body: toRegisterPromotionApiPayload(request),
    method: "POST",
    showSuccess,
    suppressErrorModal,
  });
}

