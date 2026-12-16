import type { ProductSummary as ProductCodeSummary } from "../constants/types";

export type {
  ProductCategoryCode,
  ProductColorCode,
  ProductSizeCode,
  ProductStatusCode,
  ProductTagCode,
  ProductTags,
  ProductTypeCode,
} from "../constants/types";

export type ProductKind = "product" | "emoji" | "mememoji";

export type ProductSummary = ProductCodeSummary & {
  searchBoostScore?: number | null;
  tag: string;
  kind: ProductKind;
};

export type ProductPageMode = "all" | "product" | "emojiItem" | "emoji" | "mememoji";

export type PaymentProvider = "TOSS" | "NAVER" | "KAKAOPAY";
