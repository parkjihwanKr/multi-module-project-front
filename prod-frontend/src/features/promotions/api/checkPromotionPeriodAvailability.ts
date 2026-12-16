import type { PromotionType } from "../types";
import { requestPromotionJson } from "./promotionApiClient";

export type PromotionPeriodAvailabilityRequest = {
  type: PromotionType;
  startAt: string;
  endAt: string;
  timeZone: string;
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
  return requestPromotionJson<PromotionPeriodAvailabilityResponse>("/v1/promotions/period", {
    searchParams: request,
  });
}
