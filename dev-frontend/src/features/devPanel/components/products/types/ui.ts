export type SummarizedProduct = {
  id: string;
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
  image?: string | null;
};

export type ProductGridParams = {
  mine?: boolean;
  pageSize?: number; // 기본 20
};

export type ProductPageState = {
  page: number;
  setPage: (p: number | ((prev: number) => number)) => void;
  total?: number;
  totalPages?: number;
  loading: boolean;
  items: SummarizedProduct[];
  padded: SummarizedProduct[];
  canPrev: boolean;
  canNext: boolean;
};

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
