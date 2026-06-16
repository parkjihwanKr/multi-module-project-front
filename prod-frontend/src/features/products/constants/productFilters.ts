import { products } from "./mockProducts";
import type { ProductSummary } from "./types";
import type { CommerceSelectOption } from "../../../components/CommerceSelect";

export type ProductKind = ProductSummary["kind"];
export type ProductCategoryFilter = "" | ProductKind;
export type ProductTagFilter = "" | ProductSummary["tag"];

export const productCategoryOptions: CommerceSelectOption<ProductCategoryFilter>[] = [
  { label: "전체 카테고리", value: "" },
  { label: "일반 상품", value: "product" },
  { label: "이모지", value: "emoji" },
  { label: "밈모지", value: "mememoji" },
];

export const productTagOptions: CommerceSelectOption<ProductTagFilter>[] = [
  { label: "전체 태그", value: "" },
  ...Array.from(new Set(products.map((product) => product.tag))).map((tag) => ({
    label: tag,
    value: tag,
  })),
];
