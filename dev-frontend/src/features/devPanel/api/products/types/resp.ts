// src/features/devPanel/api/types/products/resp.ts
export type SummarizedProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string | null; // 서버가 대표 이미지 1개만 넣어줌
};

export type SummarizedProductsResp = {
  ok: boolean;
  items: SummarizedProduct[];
  total?: number;
};
