// src/features/devPanel/api/types/products/resp.ts
export type SummarizedProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string | null;
  status?: string;
  coverImageKey?: string;
};


export type SummarizedProductsResp = {
  ok: boolean;
  items: SummarizedProduct[];
  total?: number;
  hasMore?: boolean;
  nextCursor?: string;
};