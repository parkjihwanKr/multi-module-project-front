import type { RegisterPromotionRequest } from "../types";

export function toRegisterPromotionApiPayload(request: RegisterPromotionRequest): RegisterPromotionRequest {
  return {
    ...(request.type === "TIME_SALE" ? { stockAllocations: request.stockAllocations,
      ...(request.targetType !== "PRODUCT" && request.salesLimit ? { salesLimit: request.salesLimit } : {}),
      ...(request.targetType === "PRODUCT" && request.timeSaleUnitPrice ? { timeSaleUnitPrice: request.timeSaleUnitPrice } : {}) } : {}),
    targetType: request.targetType,
    targetId: request.targetId,
    targetName: request.targetName,
    targetStatus: request.targetStatus,
    targetSaleStartAt: request.targetSaleStartAt,
    targetSaleEndAt: request.targetSaleEndAt,
    type: request.type,
    ...(request.title ? { title: request.title } : {}),
    ...(request.description ? { description: request.description } : {}),
    promotionFee: request.promotionFee,
    startAt: request.startAt,
    endAt: request.endAt,
    timeZone: request.timeZone,
  };
}
