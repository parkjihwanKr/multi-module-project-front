// src/features/devPanel/api/products.ts
import { ENDPOINTS, METHOD } from "../env";
import { callJSON } from "../core/callJson";
import { authHeaders } from "../core/authMemory";
import {
  ProductCreateInput,
  GetSummarizedProductsParams,
  SummarizedProductsResp,
} from "./types/index.ts";

export async function apiProduct(input: ProductCreateInput) {
  return callJSON(`${ENDPOINTS.products}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: input,
  });
}

export async function apiProductDetail(id: number) {
  return callJSON(`${ENDPOINTS.productDetails(id)}`, {
    method: METHOD.get,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}

// 요약 상품 목록 (서버에서 대표 이미지 1개만 내려주는 스펙)
export async function GetSummarizedProducts(
    params: { mine: undefined | boolean; size: number | undefined; page: number }
): Promise<SummarizedProductsResp> {
  const query = new URLSearchParams({
    page: String(params.page),
    size: String(params.size),
    ...(params.mine ? { mine: "true" } : {}),
  });
  const url = `/v1/products/summarized?${query.toString()}`;
  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) return { ok: false, items: [] };
  return res.json();
}
