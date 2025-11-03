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
export async function GetSummarizedProducts(
    params: GetSummarizedProductsParams
): Promise<SummarizedProductsResp> {
  const qs = new URLSearchParams({
    page: String(params.page),     // 1-base
    size: String(params.size),
    ...(params.mine ? { mine: "true" } : {}),
  });
  const url = `${DEV_API_GATEWAY}/v1/products/summarized?${qs.toString()}`;

  const res = await fetch(url, {
    method: METHOD.get,
    credentials: "include",              // 세션 쿠키 사용 시
    headers: { Accept: "application/json" },
    mode: "cors",
  });

  const ctype = res.headers.get("content-type") || "";
  if (!ctype.includes("application/json")) {
    // HTML 등 비정상 응답 → 스펙 유지한 실패 객체
    return { ok: false, items: [], total: 0 };
  }

  const json = await res.json();

  if (!res.ok || json?.ok === false) {
    // 서버가 ok=false를 줄 수도 있으니 동일 스펙으로 패스스루/정규화
    const items = json?.items ?? json?.data?.items ?? [];
    const total = json?.total ?? json?.data?.total ?? 0;
    return { ok: false, items, total };
  }

  // 성공 정규화 (서버 키가 다르면 안전하게 매핑)
  const items = json?.items ?? json?.data?.items ?? json?.content ?? [];
  const total = json?.total ?? json?.data?.total ?? json?.totalElements ?? undefined;

  return { ok: true, items, ...(total != null ? { total } : {}) };
}