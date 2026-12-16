import type { PromotionType } from "../types";
import { getClientTimeZone } from "../utils/clientTime";
import { requestPromotionJson } from "./promotionApiClient";

export type PromotionMonthlyScheduleWeek = {
  startDate: string;
  endDate: string;
  available: boolean;
  limit: number;
  registeredCount: number;
  remainingCount: number;
};

export type PromotionMonthlySchedule = {
  month: string;
  type: string;
  weeks: PromotionMonthlyScheduleWeek[];
};

export function getPromotionMonthlySchedule(type: PromotionType, month: string) {
  return requestPromotionJson<PromotionMonthlySchedule>("/v1/promotions/calendar", {
    searchParams: { type, month, timeZone: getClientTimeZone() },
  });
}
