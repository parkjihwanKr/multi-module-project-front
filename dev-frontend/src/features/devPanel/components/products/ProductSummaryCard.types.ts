// src/features/devPanel/components/products/ProductSummaryCard.types.ts
import type {SummarizedProduct} from "./types/ui";

export type ProductSummaryLike =
    | SummarizedProduct
    | {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string | null;
};

export type ProductSummaryCardProps = {
  product: ProductSummaryLike;
  isPlaceholder?: boolean;
  onClick?: (id: string) => void;
};
