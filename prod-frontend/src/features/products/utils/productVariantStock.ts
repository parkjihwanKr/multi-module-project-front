import type { ProductColorCode, ProductSizeCode } from "../constants/types";

export type ProductVariantStock = {
  color: ProductColorCode;
  size: ProductSizeCode;
  quantity: number;
};

export function variantStockKey(color: ProductColorCode, size: ProductSizeCode): string {
  return `${color}#${size}`;
}

export function selectedVariantStocks(
  colors: ProductColorCode[], sizes: ProductSizeCode[], quantities: Record<string, string>,
): ProductVariantStock[] {
  return colors.flatMap((color) => sizes.map((size) => {
    const value = quantities[variantStockKey(color, size)]?.trim() ?? "";
    return { color, size, quantity: /^\d+$/.test(value) ? Number(value) : NaN };
  }));
}

export function variantStockTotal(variants: ProductVariantStock[]): number {
  return variants.reduce((total, variant) => total + (Number.isSafeInteger(variant.quantity) && variant.quantity >= 0 ? variant.quantity : 0), 0);
}

export function validateVariantStocks(variants: ProductVariantStock[]): string | null {
  if (variants.length === 0) return "색상과 사이즈를 각각 최소 1개 선택해 주세요.";
  if (variants.some(({ quantity }) => !Number.isSafeInteger(quantity) || quantity < 0)) {
    return "모든 옵션 조합의 수량을 0 이상의 정수로 입력해 주세요.";
  }
  const total = variantStockTotal(variants);
  if (!Number.isSafeInteger(total)) return "총수량이 입력 가능한 범위를 초과했습니다.";
  if (total === 0) return "옵션별 수량의 합계는 최소 1개 이상이어야 합니다.";
  return null;
}
