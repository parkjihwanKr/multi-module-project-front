import {FileMetaInput} from "./common.ts";

export type ProductCreateInput = {
  name: string;
  description: number | string; // 서버 스펙에 맞춰 string으로 고정 권장
  quantity: number;
  price: number;
  images: FileMetaInput[];
  certificates: FileMetaInput[];

  coverImageKey?: string;
  imageKeyList: string[];
  certificateKeyList: string[];
};

export type ProductUpdateInput = {
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  coverImageKey?: string | null;
  imageKeyList?: string[];
  certificateKeyList?: string[];
};

export type ProductIndexHint =
    | "USER_SUB"
    | "NAME"
    | "STATUS_CREATED_AT"
    | "STATUS_PRICE"
    | "STATUS_UPDATED_AT"
    | "SCAN";

export type GetSummarizedProductsParams = {
  page: number;     // 1-base
  size: number;
  mine?: boolean;

  index?: ProductIndexHint;
  asc?: boolean;

  statusPrefix?: string;
  createdFrom?: number;
  createdTo?: number;

  name?: string;
  namePrefix?: string;

  status?: string;
  priceFrom?: number;
  priceTo?: number;

  updatedFrom?: number;
  updatedTo?: number;

  cursor?: string;

  // SCAN 전용(지양)
  scanStatus?: string;
  scanNamePrefix?: string;
};

// default index : status_created_at
//
export function buildSummarizedProductsQuery(params: GetSummarizedProductsParams): URLSearchParams {
  const qs = new URLSearchParams({
    page: String(params.page ?? 1),
    size: String(params.size ?? 20),
    mine: String(!!params.mine),
  });

  // 기본 인덱스: STATUS_CREATED_AT
  const index = params.index ?? "STATUS_CREATED_AT";
  qs.set("index", index);

  if (typeof params.asc === "boolean") qs.set("asc", String(params.asc));
  if (params.statusPrefix) qs.set("statusPrefix", params.statusPrefix);
  if (params.createdFrom != null) qs.set("createdFrom", String(params.createdFrom));
  if (params.createdTo != null) qs.set("createdTo", String(params.createdTo));
  if (params.name) qs.set("name", params.name);
  if (params.namePrefix) qs.set("namePrefix", params.namePrefix);
  if (params.status) qs.set("status", params.status);
  if (params.priceFrom != null) qs.set("priceFrom", String(params.priceFrom));
  if (params.priceTo != null) qs.set("priceTo", String(params.priceTo));
  if (params.updatedFrom != null) qs.set("updatedFrom", String(params.updatedFrom));
  if (params.updatedTo != null) qs.set("updatedTo", String(params.updatedTo));
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.scanStatus) qs.set("scanStatus", params.scanStatus);
  if (params.scanNamePrefix) qs.set("scanNamePrefix", params.scanNamePrefix);

  return qs;
}