import type { PromotionType } from "../types";

export type PromotionTypeOption = {
  value: PromotionType;
  label: string;
  dailyFee: number;
  registrationLimit: number;
  description: string;
};

export const DAY_MS = 24 * 60 * 60 * 1000;

export const PROMOTION_TYPE_OPTIONS: PromotionTypeOption[] = [
  {
    value: "MAIN_BANNER",
    label: "메인 배너",
    dailyFee: 10_000,
    registrationLimit: 10,
    description: "같은 기간 내 최대 10개\n1일 기준 10,000원",
  },
  {
    value: "CATEGORY_FEATURED",
    label: "카테고리 추천",
    dailyFee: 7_000,
    registrationLimit: 30,
    description: "같은 기간 내 최대 30개\n1일 기준 7,000원",
  },
  {
    value: "SEARCH_BOOST",
    label: "검색 부스트",
    dailyFee: 5_000,
    registrationLimit: 50,
    description: "같은 기간 내 최대 50개\n1일 기준 5,000원",
  },
];

export const DEFAULT_PROMOTION_TYPE = "MAIN_BANNER" satisfies PromotionType;

export function getPromotionTypeOption(type: PromotionType): PromotionTypeOption {
  return PROMOTION_TYPE_OPTIONS.find((option) => option.value === type) ?? PROMOTION_TYPE_OPTIONS[0];
}
