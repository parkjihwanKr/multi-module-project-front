import { PRODUCT_CLOTHING_SIZE_CODES, PRODUCT_SHOE_SIZE_CODES, type ProductCategoryCode, type ProductColorCode, type ProductSizeCode } from "./types";

export type OptionUsage = "REQUIRED" | "OPTIONAL" | "NOT_APPLICABLE";
export type SizeKind = "CLOTHING" | "SHOES" | "WAIST" | "RING" | "LENGTH" | "DIMENSIONS" | "PAPER";
export type ProductOptionPolicy = Readonly<{
  colorUsage: OptionUsage;
  sizeUsage: OptionUsage;
  sizeKinds: readonly SizeKind[];
}>;

// 백엔드 ProductOptionPolicy의 등록용 카테고리 정책과 함께 유지한다.
export const productOptionPolicies = {
  HOODIE: { colorUsage: "OPTIONAL", sizeUsage: "REQUIRED", sizeKinds: ["CLOTHING"] },
  TOP: { colorUsage: "OPTIONAL", sizeUsage: "REQUIRED", sizeKinds: ["CLOTHING"] },
  BOTTOM: { colorUsage: "OPTIONAL", sizeUsage: "REQUIRED", sizeKinds: ["CLOTHING", "WAIST"] },
  OUTER: { colorUsage: "OPTIONAL", sizeUsage: "REQUIRED", sizeKinds: ["CLOTHING"] },
  SHOES: { colorUsage: "OPTIONAL", sizeUsage: "REQUIRED", sizeKinds: ["SHOES"] },
  BAG: { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["DIMENSIONS"] },
  ACCESSORY: { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["RING", "LENGTH"] },
  ELECTRONICS: { colorUsage: "OPTIONAL", sizeUsage: "NOT_APPLICABLE", sizeKinds: [] },
  FURNITURE: { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["DIMENSIONS"] },
  STATIONERY: { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["PAPER"] },
  BOOK: { colorUsage: "OPTIONAL", sizeUsage: "NOT_APPLICABLE", sizeKinds: [] },
  TOY: { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["DIMENSIONS"] },
  DIGITAL: { colorUsage: "NOT_APPLICABLE", sizeUsage: "NOT_APPLICABLE", sizeKinds: [] },
} as const satisfies Partial<Record<ProductCategoryCode, ProductOptionPolicy>>;

export function productOptionPolicyFor(category: ProductCategoryCode): ProductOptionPolicy {
  return productOptionPolicies[category as keyof typeof productOptionPolicies]
    ?? { colorUsage: "OPTIONAL", sizeUsage: "OPTIONAL", sizeKinds: ["CLOTHING", "SHOES", "WAIST", "RING", "LENGTH", "DIMENSIONS", "PAPER"] };
}

export function defaultProductOptions(category: ProductCategoryCode): { color: ProductColorCode[]; size: ProductSizeCode[] } {
  const policy = productOptionPolicyFor(category);
  return { color: policy.colorUsage === "REQUIRED" ? [] : ["DEFAULT"], size: policy.sizeUsage === "REQUIRED" ? [] : ["ONE_SIZE"] };
}

export const sizeKindLabels: Record<SizeKind, string> = {
  CLOTHING: "의류 사이즈", SHOES: "신발 (mm)", WAIST: "허리 (인치)",
  RING: "반지 호수", LENGTH: "길이 (cm)", DIMENSIONS: "실측 치수 (mm)", PAPER: "종이 규격",
};

export function sizeCodesForKind(kind: SizeKind): ProductSizeCode[] {
  switch (kind) {
    case "CLOTHING": return [...PRODUCT_CLOTHING_SIZE_CODES];
    case "SHOES": return [...PRODUCT_SHOE_SIZE_CODES];
    case "WAIST": return Array.from({ length: 17 }, (_, i) => `WAIST_${i + 24}_IN` as ProductSizeCode);
    case "RING": return Array.from({ length: 30 }, (_, i) => `RING_${i + 1}` as ProductSizeCode);
    case "PAPER": return ["A4", "A5", "B5"];
    default: return [];
  }
}

export function productSizeLabel(code: string): string {
  if (code === "ONE_SIZE") return "사이즈 미사용";
  if (code === "FREE") return "FREE (프리 사이즈)";
  if (/^\d{3}$/.test(code)) return `${code}mm`;
  if (code.startsWith("WAIST_")) return `${code.split("_")[1]}인치`;
  if (code.startsWith("RING_")) return `${code.split("_")[1]}호`;
  if (code.startsWith("LENGTH_")) return `${code.split("_")[1]}cm`;
  if (code.startsWith("DIMENSIONS_")) return `${code.slice(11, -3).replaceAll("X", " × ")}mm`;
  return code;
}

export function isSizeAllowed(category: ProductCategoryCode, code: string): boolean {
  const policy = productOptionPolicyFor(category);
  if (code === "ONE_SIZE") return policy.sizeUsage !== "REQUIRED";
  if (policy.sizeUsage === "NOT_APPLICABLE") return false;
  return policy.sizeKinds.some(kind => sizeCodesForKind(kind).includes(code as ProductSizeCode)
    || (kind === "LENGTH" && /^LENGTH_[1-9]\d{0,2}_CM$/.test(code))
    || (kind === "DIMENSIONS" && /^DIMENSIONS_[1-9]\d{0,3}X[1-9]\d{0,3}(?:X[1-9]\d{0,3})?_MM$/.test(code)));
}

export function validateProductOptions(category: ProductCategoryCode, colors: ProductColorCode[], sizes: ProductSizeCode[]): string | null {
  const policy = productOptionPolicyFor(category);
  if (!colors.length || !sizes.length) return "사용하는 옵션을 각각 하나 이상 선택해 주세요.";
  if (new Set(colors).size !== colors.length || new Set(sizes).size !== sizes.length) return "옵션은 중복 선택할 수 없습니다.";
  if ((colors.includes("DEFAULT") && (colors.length !== 1 || policy.colorUsage === "REQUIRED"))
    || (policy.colorUsage === "NOT_APPLICABLE" && colors.some(color => color !== "DEFAULT"))) return "카테고리에 맞는 색상 옵션을 선택해 주세요.";
  if ((sizes.includes("ONE_SIZE") && sizes.length !== 1) || sizes.some(size => !isSizeAllowed(category, size))) return "카테고리에 맞는 사이즈 규격을 선택해 주세요.";
  if (category === "BOTTOM" && sizes.some(s => s.startsWith("WAIST_")) && sizes.some(s => !s.startsWith("WAIST_"))) return "하의는 의류 사이즈와 허리 인치 규격을 함께 사용할 수 없습니다.";
  return null;
}

export const PRODUCT_OPTION_CAUTIONS = [
  "카테고리에 따라 사용할 수 있는 색상과 사이즈 규격이 다릅니다. 카테고리를 바꾸면 옵션과 옵션별 수량이 초기화됩니다.",
  "후드·상의·하의·아우터·신발은 사이즈가 필수입니다. 하의는 의류 사이즈 또는 허리 인치 중 하나를 사용합니다.",
  "색상을 선택해서 구매할 수 있는 상품에만 색상 옵션을 사용하세요. 도서의 표지 색상과 완구의 랜덤 색상은 일반적으로 구매 옵션이 아닙니다.",
  "색상·사이즈 미사용은 기본 옵션으로 재고를 관리합니다. FREE는 의류 규격이며 사이즈 미사용과 다릅니다.",
  "액세서리는 반지 호수·길이, 가방·가구·완구는 실측 치수, 문구는 종이 규격을 사용할 수 있습니다. 도서·전자기기는 사이즈를 사용하지 않습니다.",
  "캐릭터·판본·용량·소재를 색상이나 사이즈로 등록하지 마세요. 이모지·밈모지는 색상·사이즈 구매 옵션을 저장하지 않습니다.",
] as const;
