// src/features/devPanel/api/products.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {
  GetSummarizedProductsParams,
  ProductCreateInput,
  SummarizedProductsResp,
} from "./types/index.ts";
import { buildSummarizedProductsQuery } from "./types/index.ts";

export async function apiCreateProduct(input: ProductCreateInput) {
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
export async function apiGetSummarizedProducts(
    params: GetSummarizedProductsParams
): Promise<SummarizedProductsResp> {
  // index 기본값을 STATUS_CREATED_AT로 보장
  const qs = buildSummarizedProductsQuery({
    ...params,
    index: params.index ?? "STATUS_CREATED_AT",
  });

  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.summarizedProducts}?${qs.toString()}`;
  // 이하 동일
  const res = await fetch(url, {
    method: METHOD.get,
    credentials: "omit",
    headers: { Accept: "application/json" },
    mode: "cors",
  });
  const ctype = res.headers.get("content-type") || "";
  if (!ctype.includes("application/json")) {
    return { ok: false, items: [], total: 0 };
  }
  const json = await res.json();
  if (!res.ok || json?.ok === false) {
    const items = json?.items ?? json?.data?.items ?? [];
    const total = json?.total ?? json?.data?.total ?? 0;
    return { ok: false, items, total };
  }
  const items = json?.items ?? json?.data?.items ?? json?.content ?? [];
  const total = json?.total ?? json?.data?.total ?? json?.totalElements ?? undefined;
  return { ok: true, items, ...(total != null ? { total } : {}) };
}