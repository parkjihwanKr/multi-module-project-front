import { categoryLabels, productTagLabels } from "../../products/constants/catalogClassification";
import { PRODUCT_CATEGORY_CODES, PRODUCT_TAG_CODES } from "../../products/constants/types";
import type { RecommendationInput } from "../types/recommendation";

const typeLabels = { product: "상품", emoji: "이모지", mememoji: "밈모지" };

export function summarizeRecommendation(input: RecommendationInput): string {
  return [
    `상품명: ${input.name || "미지정"}`,
    `설명: ${input.description || "미지정"}`,
    `상품 타입: ${typeLabels[input.type]}`,
    `카테고리: ${input.category ? categoryLabels[input.category] : "전체"}`,
    `태그: ${input.tags.length ? input.tags.map((tag) => productTagLabels[tag]).join(", ") : "미지정"}`,
  ].join("\n");
}

export function isRecommendationInput(value: unknown): value is RecommendationInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Record<string, unknown>;
  return typeof input.name === "string" && input.name.length <= 100
    && typeof input.description === "string" && input.description.length <= 700
    && typeof input.type === "string" && Object.hasOwn(typeLabels, input.type)
    && typeof input.category === "string" && (input.category === "" || (PRODUCT_CATEGORY_CODES as readonly string[]).includes(input.category))
    && Array.isArray(input.tags) && input.tags.length <= 10
    && input.tags.every((tag) => typeof tag === "string" && (PRODUCT_TAG_CODES as readonly string[]).includes(tag));
}
