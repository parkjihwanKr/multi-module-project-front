import type { CommerceSelectOption } from "../../../components/CommerceSelect";
import { categoryLabels, productTagLabels } from "./catalogClassification";
import { PRODUCT_CATEGORY_CODES, PRODUCT_TAG_CODES, type ProductCategoryCode, type ProductTagCode } from "./types";

export type ProductCategoryFilter = "" | ProductCategoryCode;
export type ProductTagFilter = "" | ProductTagCode;

export const productCategoryOptions: CommerceSelectOption<ProductCategoryFilter>[] = [
  { label: "전체 카테고리", value: "" },
  ...PRODUCT_CATEGORY_CODES.map((code) => ({ label: categoryLabels[code], value: code })),
];

export const productTagOptions: CommerceSelectOption<ProductTagFilter>[] = [
  { label: "전체 태그", value: "" },
  ...PRODUCT_TAG_CODES.map((code) => ({ label: productTagLabels[code], value: code })),
];
