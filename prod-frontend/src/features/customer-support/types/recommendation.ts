import type { ProductCategoryFilter } from "../../products/constants/productFilters";
import type { ProductTagCode } from "../../products/constants/types";

export type RecommendationInput = {
  name: string;
  description: string;
  type: "product" | "emoji" | "mememoji";
  category: ProductCategoryFilter;
  tags: ProductTagCode[];
};
