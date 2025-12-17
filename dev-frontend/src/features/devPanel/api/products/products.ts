// src/features/devPanel/api/products.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {
  buildSummarizedProductsQuery,
  GetSummarizedProductsParams,
  ProductCreateInput,
  ProductDetailsData,
  ProductUpdateInput,
  SummarizedProductsResp,
} from "./types/index.ts";
import {toPublicUrl} from "../../components/products/lib/toPublicUrl";

export async function apiCreateProduct(input: ProductCreateInput) {
  return callJSON(`${ENDPOINTS.product}`, {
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
  console.log("summarized product resp.json : ", json);
  if (!res.ok || json?.ok === false) {
    const items = json?.items ?? json?.data?.items ?? [];
    const total = json?.total ?? json?.data?.total ?? 0;
    return { ok: false, items, total };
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

  console.log("summarized products items : ",items);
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
    console.log("product details resp.json : ",json);
    // 1) json.ok가 거짓이면 에러로 반환
    if (typeof json?.ok === "boolean" && json.ok === false) {
      return { ok: false, error: json?.message || "Server returned ok: false" };
    }

    // 2) 어떤 형태든 안전하게 아이템 본문 추출: item → data → 루트
    const it = json?.item ?? json?.data ?? json;

    // 3) CDN URL 생성 시 /public/ 접두어 제거 (CF가 Origin Path=public/인 케이스 대응)

    // isOwner 필드의 위치가 item에서 생성되지 않기에
    const isOwner: boolean =
        typeof it.isOwner === "boolean"
            ? it.isOwner
            : typeof json?.isOwner === "boolean"
                ? json.isOwner
                : false;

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

      // 존재하면, true, false / 존재하지 않으면, 무조건 false
      isOwner,
    };

    // 4) 필수키 검증(선택): id 없으면 실패로 간주
    if (!data.id) {
      return { ok: false, error: "Invalid response: missing product id" };
    }
    console.log("product details : ", data);
    return { ok: true, data };
  } catch (e: any) {
    return { ok: false, error: e?.message || String(e) };
  }
}

export async function apiUpdateProduct(id: string, input: ProductUpdateInput) {
  // create 와 동일하게 callJSON + ENDPOINTS.products 기반 경로 사용
  return callJSON(`${ENDPOINTS.products}/${id}`, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: input,
  });
}

export async function apiDeleteProduct(id : string){
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.products}/${id}`;
  const resp = await fetch(url, {
    method: METHOD.delete,
    credentials: "omit",
    headers: {...authHeaders()}
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new Error(
        `상품 삭제 실패 (status=${resp.status}, body=${text || "no body"})`
    );
  }
}