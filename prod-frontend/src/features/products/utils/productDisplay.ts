import type { ProductPageMode, ProductSummary, ProductTagCode, ProductTypeCode } from "../types";

const pageModeTypes: Record<Exclude<ProductPageMode, "all">, ProductTypeCode> = {
  product: "GENERAL",
  emoji: "EMOJI",
  mememoji: "MEME_EMOJI",
};

export function normalizeTag(tag: string) {
  return tag.replace(/^#/, "").toLowerCase();
}

export function matchesProductPageMode(product: ProductSummary, mode: ProductPageMode) {
  return mode === "all" || product.type === pageModeTypes[mode];
}

export function getProductPrimaryTag(product: ProductSummary): ProductTagCode {
  return product.tags[0];
}

export function getProductTagLabel(product: ProductSummary) {
  return `#${getProductPrimaryTag(product)}`;
}

export function getProductTagPathValue(product: ProductSummary) {
  return normalizeTag(getProductPrimaryTag(product));
}

export function hasProductTag(product: ProductSummary, tag: string) {
  return product.tags.some((productTag) => normalizeTag(productTag) === normalizeTag(tag));
}
