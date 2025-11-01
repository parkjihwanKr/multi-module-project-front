import {FileMetaInput} from "./common.ts";

export type ProductCreateInput = {
  name: string;
  description: number | string; // 서버 스펙에 맞춰 string으로 고정 권장
  quantity: number;
  price: number;
  images: FileMetaInput[];
  certificates: FileMetaInput[];
};

export type GetSummarizedProductsParams = {
  page: number;   // 1-base
  size: number;   // e.g. 20
  mine?: boolean; // 내 상품만 보기
};