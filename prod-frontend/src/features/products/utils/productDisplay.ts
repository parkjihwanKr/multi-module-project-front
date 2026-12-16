import type { ProductPageMode, ProductSummary, ProductTagCode, ProductTypeCode } from "../types";

const pageModeTypes: Record<Exclude<ProductPageMode, "all">, ProductTypeCode> = {
  product: "GENERAL",
  emojiItem: "EMOJI_ITEM",
  emoji: "EMOJI",
  mememoji: "MEME_EMOJI",
};

export function normalizeTag(tag: string) {
  return tag.replace(/^#/, "").toLowerCase();
}

export function matchesProductPageMode(product: ProductSummary, mode: ProductPageMode) {
  return mode === "all" || product.type === pageModeTypes[mode];
}

export function getProductPrimaryTag(product: ProductSummary): ProductTagCode | undefined {
  return product.tags[0];
}

export function getProductTagLabel(product: ProductSummary) {
  const tag = getProductPrimaryTag(product);
  return tag ? `#${tag}` : "";
}

export function getProductTagPathValue(product: ProductSummary) {
  return normalizeTag(getProductPrimaryTag(product) ?? "");
}

export function hasProductTag(product: ProductSummary, tag: string) {
  return product.tags.some((productTag) => normalizeTag(productTag) === normalizeTag(tag));
}
