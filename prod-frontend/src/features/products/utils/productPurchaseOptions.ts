import type { ProductDetail } from "../api/productDetails";
import { productColors } from "../constants/productColors";
import type { ProductColorCode } from "../constants/types";

export function purchaseOptions(product: ProductDetail) {
  const variants = product.variants ?? [];
  return {
    colors: [...new Set(variants.length ? variants.map((variant) => variant.color) : product.colors ?? [])],
    sizes: [...new Set(variants.length ? variants.map((variant) => variant.size) : product.sizes ?? [])],
  };
}

export function initialProductOptions(product: ProductDetail, color = "", size = "") {
  const options = purchaseOptions(product);
  return {
    color: options.colors.includes(color) ? color : options.colors.length === 1 ? options.colors[0] : "",
    size: options.sizes.includes(size) ? size : options.sizes.length === 1 ? options.sizes[0] : "",
  };
}

export function selectedProductStock(product: ProductDetail, color: string, size: string): number | undefined {
  if (!color || !size) return undefined;
  if (!product.variants?.length) return undefined;
  const variant = product.variants.find((item) => item.color === color && item.size === size);
  if (!variant) return 0;
  const quantity = variant.availableQty ?? variant.quantity;
  return Number.isSafeInteger(quantity) && quantity >= 0 ? quantity : 0;
}

export function productSelectionError(product: ProductDetail, color: string, size: string, quantity: number): string {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return "주문 수량은 1 이상의 정수로 입력해 주세요.";
  if (product.kind !== "product") return "";
  if (!color || !size) return "재고 조회에서 색상과 사이즈를 선택해 주세요.";
  if (!product.variants?.length) return "옵션 재고 정보를 확인할 수 없습니다. 잠시 후 다시 조회해 주세요.";
  const options = purchaseOptions(product);
  if ((options.colors.length && !options.colors.includes(color)) || (options.sizes.length && !options.sizes.includes(size))) {
    return "색상과 사이즈를 선택해 주세요.";
  }
  const stock = selectedProductStock(product, color, size);
  if (stock === 0) return "선택한 옵션은 품절입니다.";
  if (stock !== undefined && quantity > stock) return `선택한 옵션은 최대 ${stock}개까지 주문할 수 있습니다.`;
  return "";
}

export function productColorLabel(color: string): string {
  return productColors[color as ProductColorCode]?.label ?? color;
}
