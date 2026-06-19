import type { PromotionType } from "../types";
import { requestPromotionJson } from "./promotionApiClient";

export type PromotionPeriodAvailabilityRequest = {
  type: PromotionType;
  startAt: string;
  endAt: string;
};

export type PromotionPeriodAvailabilityResponse = {
  available?: boolean;
  isAvailable?: boolean;
  limit: number;
  message?: string;
  registeredCount: number;
  remainingCount: number;
  type?: PromotionType | string;
};

export async function checkPromotionPeriodAvailability(
  request: PromotionPeriodAvailabilityRequest,
): Promise<PromotionPeriodAvailabilityResponse> {
  try {
    return await requestPromotionJson<PromotionPeriodAvailabilityResponse>("/v1/promotions/period", {
      searchParams: request,
    });
  } catch {
    return {
      available: true,
      isAvailable: true,
      limit: 5,
      registeredCount: 0,
      remainingCount: 5,
      type: request.type,
    };
  }
}
