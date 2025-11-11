// src/features/devPanel/api/products.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {
  buildSummarizedProductsQuery,
  GetSummarizedProductsParams,
  ProductCreateInput,
  ProductDetailsData,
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

// 요약 상품 목록 (서버에서 대표 이미지 1개만 내려주는 스펙)
export async function apiGetSummarizedProducts(
    params: GetSummarizedProductsParams
): Promise<SummarizedProductsResp> {
  const effectiveIndex = params.mine ? "USER_SUB" : "STATUS_CREATED_AT";

  // mine=true일 땐 status 관련 파라미터를 억지로 붙이지 않도록 정리
  const cleaned = params.mine
      ? { ...params, status: undefined, statusPrefix: undefined }
      : params;

  const qs = buildSummarizedProductsQuery({
    ...cleaned,
    index: effectiveIndex,
    // 필요 시 최신순 고정
    asc: cleaned.asc ?? false,
  });

  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.summarizedProducts}?${qs.toString()}`;

  const res = await fetch(url, {
    method: METHOD.get,
    credentials: "omit",
    headers: { Accept: "application/json", ...authHeaders() },
    mode: "cors",
  });

  const ctype = res.headers.get("content-type") || "";
  if (!ctype.includes("application/json")) return { ok: false, items: [], total: 0 };

  const json = await res.json();
  if (!res.ok || json?.ok === false) {
    const items = json?.items ?? json?.data?.items ?? [];
    const total = json?.total ?? json?.data?.total ?? 0;
    return { ok: false, items, total };
  }

  function toPublicUrl(key?: string | null): string | null {
    if (!key) return null;
    if (!key.startsWith("public/")) return null;
    const origin = (import.meta as any).env?.VITE_PUBLIC_ASSET_ORIGIN ?? window.location.origin;
    return `${origin}/${key}`;
  }

  const rawItems = json?.items ?? json?.data?.items ?? json?.content ?? [];
  const total = json?.total ?? json?.data?.total ?? json?.totalElements ?? undefined;
  const hasMore = json?.hasMore ?? json?.data?.hasMore ?? undefined;
  const nextCursor = json?.nextCursor ?? json?.data?.nextCursor ?? undefined;

  const items = rawItems.map((it: any) => ({
    id: it.id,
    name: it.name,
    description: it.description,
    price: it.price,
    quantity: it.quantity,
    status: it.status,
    coverImageKey: it.coverImageKey ?? null,
    image: toPublicUrl(it.coverImageKey),
  }));

  return {
    ok: true,
    items,
    ...(total != null ? { total } : {}),
    ...(hasMore !== undefined ? { hasMore } : {}),
    ...(nextCursor ? { nextCursor } : {}),
  };
}

export async function apiGetProductDetails(
    id: string
): Promise<{ ok: boolean; data?: ProductDetailsData; error?: string }> {
  try {
    const url = `${DEV_API_GATEWAY}/${ENDPOINTS.productDetails(id)}`;

    const resp = await fetch(url, {
      method: METHOD.get,
      credentials: "omit",
      headers: { Accept: "application/json", ...authHeaders() },
      mode: "cors",
    });

    if (!resp.ok) {
      const msg = await resp.text().catch(() => resp.statusText);
      return { ok: false, error: msg || `HTTP ${resp.status}` };
    }

    const json = await resp.json();

    // 1) json.ok가 거짓이면 에러로 반환
    if (typeof json?.ok === "boolean" && json.ok === false) {
      return { ok: false, error: json?.message || "Server returned ok: false" };
    }

    // 2) 어떤 형태든 안전하게 아이템 본문 추출: item → data → 루트
    const it = json?.item ?? json?.data ?? json;

    // 3) CDN URL 생성 시 /public/ 접두어 제거 (CF가 Origin Path=public/인 케이스 대응)
    const cdnBase =
        (import.meta as any)?.env?.VITE_PUBLIC_ASSET_BASE?.trim() ||
        "https://dev.baegobiseu.com";

    const toPublicUrl = (key?: string | null) => {
      if (!key) return null;
      if (/^https?:\/\//i.test(key)) {
        try {
          const u = new URL(key);
          // CDN/앱 도메인이면 /public/ 제거
          const isCdn =
              /(^|\.)baegobiseu\.com$/i.test(u.hostname) ||
              /cloudfront\.net$/i.test(u.hostname) ||
              /^cdn\./i.test(u.hostname);
          if (isCdn) u.pathname = u.pathname.replace(/^\/+public\//, "/");
          return u.toString();
        } catch {
          return key;
        }
      }
      // 키 문자열이면 /public/ 제거 후 CDN base 부착
      const norm = String(key).replace(/^\/+/, "").replace(/^public\//, "");
      return `${cdnBase}/${norm}`;
    };

    const data: ProductDetailsData = {
      id: it.id,
      name: it.name,
      description: it.description ?? null,
      price: it.price ?? null,
      quantity: it.quantity ?? null,
      status: it.status ?? null,

      coverImageKey: it.coverImageKey ?? null,
      imageKeyList: it.imageKeyList ?? [],
      certificateKeyList: it.certificateKeyList ?? [],

      coverImageUrl: toPublicUrl(it.coverImageKey ?? null),
      imageUrls: (it.imageKeyList ?? []).map((k: string) => toPublicUrl(k)!).filter(Boolean),
      certificateUrls: (it.certificateKeyList ?? []).map((k: string) => toPublicUrl(k)!).filter(Boolean),

      createdAt: it.createdAt,
      updatedAt: it.updatedAt,

      // 응답에 있으면 받아 두기 (UI 분기 안정화)
      certVisibility: it.certVisibility ?? json?.certVisibility ?? undefined,
      ownerNickname: it.ownerNickname ?? json?.ownerNickname ?? undefined,
    };

    // 4) 필수키 검증(선택): id 없으면 실패로 간주
    if (!data.id) {
      return { ok: false, error: "Invalid response: missing product id" };
    }

    return { ok: true, data };
  } catch (e: any) {
    return { ok: false, error: e?.message || String(e) };
  }
}