import type { ProductPageMode } from "../types";

export const PRODUCTS_PER_PAGE = 20;

export const productPageTabs: { label: string; mode: ProductPageMode; path: string }[] = [
  { label: "통합 상품", mode: "all", path: "/products/all" },
  { label: "일반 상품", mode: "product", path: "/products/goods" },
  { label: "이모지/밈모지 상품", mode: "emojiItem", path: "/products/emoji-items" },
  { label: "이모지 상품", mode: "emoji", path: "/products/emojis" },
  { label: "밈모지 상품", mode: "mememoji", path: "/products/memeemojis" },
];

export const productPageTitles: Record<ProductPageMode, string> = {
  all: "통합 상품",
  product: "일반 상품",
  emojiItem: "이모지/밈모지 상품",
  emoji: "이모지 전용 상품",
  mememoji: "밈모지 상품",
};
