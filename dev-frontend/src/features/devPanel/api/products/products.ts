// src/features/devPanel/api/products.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {
  GetSummarizedProductsParams,
  ProductCreateInput,
  SummarizedProductsResp,
} from "./types/index.ts";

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
export async function GetSummarizedProducts(params: { page: number; size: number; mine?: boolean }) {
  const query = new URLSearchParams({
    page: String(params.page),
    size: String(params.size),
    ...(params.mine ? { mine: "true" } : {}),
  });

  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.summarizedProducts}?${query.toString()}`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "omit",
    headers: { Accept: "application/json" },
    mode: "cors",
  });

  const ctype = res.headers.get("content-type") || "";
  if (!ctype.includes("application/json")) {
    // HTML(에러 페이지) 등이 온 경우 안전 처리
    const html = await res.text();
    return { ok: false, items: [], error: "NON_JSON_RESPONSE", html };
  }

  const json = await res.json();
  if (!res.ok || json?.ok === false) {
    return { ok: false, items: [], error: json?.message || `HTTP_${res.status}` };
  }

  const items = json?.items ?? json?.data?.items ?? json?.content ?? [];
  return { ok: true, items };
}