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
    value: "TIME_SALE",
    label: "타임세일",
    dailyFee: 1_000,
    registrationLimit: 7,
    description: "선택한 하루 16:30~17:15:00\n행사 요금 1,000원 · 일반 판매 유지",
  },
  {
    value: "MAIN_BANNER",
    label: "메인 배너",
    dailyFee: 5_000,
    registrationLimit: 7,
    description: "같은 주 전체 최대 7개\n1일 기준 5,000원",
  },
  {
    value: "CATEGORY_FEATURED",
    label: "카테고리 추천",
    dailyFee: 2_000,
    registrationLimit: 7,
    description: "같은 주 전체 최대 7개\n1일 기준 2,000원",
  },
  {
    value: "SEARCH_BOOST",
    label: "검색 부스트",
    dailyFee: 1_000,
    registrationLimit: 7,
    description: "같은 주 전체 최대 7개\n1일 기준 1,000원",
  },
];

export const DEFAULT_PROMOTION_TYPE = "MAIN_BANNER" satisfies PromotionType;

export function getPromotionTypeOption(type: PromotionType): PromotionTypeOption {
  return PROMOTION_TYPE_OPTIONS.find((option) => option.value === type) ?? PROMOTION_TYPE_OPTIONS[0];
}
