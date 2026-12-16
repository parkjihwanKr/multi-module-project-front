import type { GetPromotionResponse } from "../../types";

export type PromotionRefundTarget = Pick<
  GetPromotionResponse,
  "id" | "promotionFee" | "status" | "title" | "type"
>;
