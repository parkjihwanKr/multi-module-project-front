import {DEV_API_GATEWAY, ENDPOINTS, METHOD, resolveUrl} from "./env";
import {ApiError, fetchJSON} from "./http";

let ACCESS_TOKEN_MEMORY: string | null = null;
export function setAccessToken(token: string | null) {
  ACCESS_TOKEN_MEMORY = token;
}

export function getAccessToken(): string | null {
  return ACCESS_TOKEN_MEMORY;
}

export function clearAuthMemory() { ACCESS_TOKEN_MEMORY = null; }

// Authorization 헤더 부착
function authHeaders(): Record<string, string> {
  const t = getAccessToken(); // 또는 getIdToken()
  const h: Record<string, string> = {};
  if (t) h.Authorization = `Bearer ${t}`;
  return h;
}

// 리프레시 중복 호출 방지(동시 요청 큐)
let refreshPromise: Promise<string | null> | null = null;

async function tryRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      // 세션 쿠키 보내기 위해 credentials: 'include'
      const url = `${DEV_API_GATEWAY}/${ENDPOINTS.refresh}`;
      try {
        console.time("auth tryRefresh");
        console.log("auth tryRefresh → POST", url);
        const data = await fetchJSON<any>(url, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "text/plain" },
          body: "",
        });
        const token = data?.accessToken ?? data?.access_token ?? null;
        if (token) {
          setAccessToken(token);
          console.timeEnd("auth tryRefresh");
          console.log("auth tryRefresh success (accessToken in memory)");
          return token;
        }
        setAccessToken(null);
        console.timeEnd("auth tryRefresh");
        console.log("auth tryRefresh no-token");
        return null;
      } catch (e) {
        console.timeEnd("auth tryRefresh");
        console.log("auth tryRefresh fail", e);
        setAccessToken(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

// 단일 시행 테스트
let refreshInflight: Promise<string | null> | null = null;

export function tryRefreshOnce(): Promise<string | null> {
  if (refreshInflight) return refreshInflight;

  const run = async (): Promise<string | null> => {
    const url = `${DEV_API_GATEWAY}/${ENDPOINTS.refresh}`;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 2500);

    try {
      console.time("auth tryRefresh");
      console.log("auth tryRefresh → POST", url);

      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "text/plain" },
        body: "",
        signal: ctrl.signal,
      });

      let data: any = null;
      try { data = await res.json(); } catch { data = null; }

      const token: string | null = (data && (data.accessToken || data.access_token)) || null;

      if (res.ok && token) {
        setAccessToken(token);
        console.timeEnd("auth tryRefresh");
        console.log("auth tryRefresh success (accessToken in memory)");
        return token;
      }

      setAccessToken(null);
      console.timeEnd("auth tryRefresh");
      console.log("auth tryRefresh no-token", res.status, data);
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };

  refreshInflight = (async () => {
    const t1 = await run();
    if (t1) return t1;
    try { return await run(); } finally { refreshInflight = null; }
  })();

  return refreshInflight;
}

// 공통 호출: 401(만료) 시 1회 자동 갱신 후 재시도
async function callJSON<T>(
    pathOrUrl: string,
    opts: {
      method?: string;
      headers?: Record<string, string>;
      body?: any;
      credentials?: RequestCredentials;
    } = {},
    triedRefresh = false
): Promise<{ ok: boolean; status: number; statusText: string; data: T | null }> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : resolveUrl(pathOrUrl);
  const merged = { ...opts, headers: { ...(opts.headers ?? {}), ...authHeaders() } };

  try {
    console.time(`[api] ${merged.method ?? "GET"} ${url}`);
    const data = await fetchJSON<T>(url, merged);
    console.timeEnd(`[api] ${merged.method ?? "GET"} ${url}`);
    return { ok: true, status: 200, statusText: "OK", data };
  } catch (e: any) {
    console.timeEnd(`[api] ${merged.method ?? "GET"} ${url}`);
    const status = e instanceof ApiError ? e.status : e?.status;
    const statusText = e instanceof ApiError ? e.statusText : e?.statusText;

    if (status === 401 || status === 419) {
      if (triedRefresh) {
        return {
          ok: false, status: status ?? 401,
          statusText: statusText ?? "Unauthorized", data: (e?.body as T) ?? null
        };
      }
      const newToken = await tryRefresh();
      if (newToken) return callJSON<T>(url, opts, true);
      return { ok: false, status: 401, statusText: "Unauthorized", data: null };
    }
    if (e instanceof ApiError) {
      return { ok: false, status: e.status, statusText: e.statusText, data: (e.body as T) ?? null };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, status: 0, statusText: "Network Error", data: msg as unknown as T };
  }
}

export async function apiLogout() {
  const resp = await callJSON<null>(`${DEV_API_GATEWAY}/${ENDPOINTS.logout}`,
      { method: "POST", credentials: "include" });
  if (resp.ok) clearAuthMemory();
  return resp;
}

/** 이하의 API 처리는 AccessToken을 통한 API GATEWAY JWT Authorizer 인증 흐름만 처리 */
// 내 정보 조회
type Me = {
  name: string; nickname: string; phoneNumber: string;
  email: string; address: string; role: string; ver: number };

export async function apiMyInfo() {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`;
  const ah = await authHeaders();
  return callJSON<Me>(url, { method: METHOD.get, credentials: "omit", headers: { ...ah } });
}

export async function apiPatchMyInfo(payload: {
  nickname: string; name: string; address: string; phoneNumber: string; ver: number }) {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`;
  const ah = await authHeaders();
  const res = await fetch(url, { method: METHOD.patch, credentials: "omit", headers: { "Content-Type": "application/json", ...ah }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data?.ok !== false, status: res.status, data };
}

// presignResponseDto (role-doc 기존 타입 유지)
export type RoleDocPresignRespItem = { key: string; url: string; headers?: Record<string, string> };
export type RoleDocPresignBatchResp = {
  ok: boolean; sub?: string; nickname?: string; presigned: RoleDocPresignRespItem[] };

// === 신규: 업로드 타입 공통화 ===
export type UploadKind = "role-doc" | "product-image" | "product-cert";
export type PresignReqItem = {
  filename: string; size: number; mimeType: string; type: UploadKind
};
export type PresignRespItem = { key: string; url: string; headers?: Record<string, string> };
export type PresignBatchResp = { ok: boolean; sub?: string; nickname?: string; presigned: PresignRespItem[] };

// ENDPOINTS.productUploadPresign(productId) 가 없을 경우 대비한 fallback
const productUploadPresignPath = (productName: string) => {
  const anyEndpoints = ENDPOINTS as any;
  return typeof anyEndpoints.productUploadPresign ===
  "function" ? anyEndpoints.productUploadPresign(productName) : `v1/products/${productName}/uploads/presign`;
};

/**
 * 역할문서 / 상품이미지 / 상품증명서 presign 다건 요청 (공통)
 * - kind === 'role-doc'    → 기존 proveRole 엔드포인트로 POST
 * - kind === 'product-*'   → productId(라우팅) + productName(키결정) 사용, 바디에는 productName만 전송
 *
 * 서버 S3 경로 기대:
 * - role-doc       → users/{닉}/roles/credentials/{yyyy}/{MM}/...
 * - product-image  → users/{닉}/product/{productName}/images/{yyyy}/{MM}/...
 * - product-cert   → users/{닉}/product/{productName}/cert/{yyyy}/{MM}/...
 */
export async function apiGetUploadPresignBatch(
    kind: UploadKind,
    files: PresignReqItem[],
    opts?: { productId?: string | number; productName?: string }
) {
  const normalized: PresignReqItem[] = files.map(f => ({ ...f, type: kind }));

  if (kind === "role-doc") {
    const url = `${DEV_API_GATEWAY}/${ENDPOINTS.proveRole}`;
    return callJSON<PresignBatchResp>(url, { method: METHOD.post, credentials: "omit", headers: { ...authHeaders(), "Content-Type": "application/json" }, body: { files: normalized } });
  }

  // product-image / product-cert
  const productName = opts?.productName;
  if (!productName) {
    return { ok: false, status: 400, statusText: "Bad Request",
      data: {
        ok: false,
        error: "VALIDATION-ERROR",
        message: "productName이 필요합니다."
    } as unknown as PresignBatchResp };
  }

  const url = `${DEV_API_GATEWAY}/${productUploadPresignPath(productName)}`;
  return callJSON<PresignBatchResp>(url, { method: METHOD.post, credentials: "omit", headers: { ...authHeaders(), "Content-Type": "application/json" }, body: { productName, files: normalized } });
}

// === 하위 호환: 기존 role-doc 전용 함수는 그대로 유지(내부 위임) ===
export async function apiGetRoleDocPresignBatch(input: {
  filename: string; size: number; mimeType: string; type: string }[]) {
  const asCommon: PresignReqItem[] = input.map(it => ({ filename: it.filename, size: it.size, mimeType: it.mimeType, type: "role-doc" }));
  return apiGetUploadPresignBatch("role-doc", asCommon);
}

// 상품 이미지/증명서 편의 래퍼
export async function apiGetProductImagePresignBatch(
    productName: string, items: Omit<PresignReqItem, "type">[]) {
  const files: PresignReqItem[] = items.map(i => ({ ...i, type: "product-image" }));
  return apiGetUploadPresignBatch("product-image", files, { productName });
}

export async function apiGetProductCertPresignBatch(
    productName: string, items: Omit<PresignReqItem, "type">[]) {
  const files: PresignReqItem[] = items.map(i => ({ ...i, type: "product-cert" }));
  return apiGetUploadPresignBatch("product-cert", files, { productName });
}

export async function putToS3(url: string, file: File, extraHeaders?: Record<string, string>) {
  const headers = new Headers();
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) headers.set(k.toLowerCase(), v);
  }
  if (!headers.has("content-type") && file.type) headers.set("content-type", file.type);

  const res = await fetch(url, { method: "PUT", credentials: "omit", headers, body: file });
  if (!res.ok) throw new Error(`S3 upload failed: ${res.status} ${res.statusText}`);
}

export async function apiRequestPatchMyRole(input: { role: string; message?: string; files: File[] }) {
  const selected = (input.files ?? []).filter(f => f && f.size > 0).slice(0, 3);
  if (selected.length < 1) {
    return { ok: false, status: 400, statusText: "Bad Request", data: { ok: false, error: "VALIDATION-ERROR", message: "파일은 최소 1개 필요합니다." } };
  }

  // 1) presign 여러 개 (role-doc)
  const metas: PresignReqItem[] = selected.map(f => ({ filename: f.name, mimeType: f.type || "application/octet-stream", size: f.size, type: "role-doc" }));
  console.debug("presign metas", metas);

  const pre = await apiGetUploadPresignBatch("role-doc", metas);
  if (!pre.ok || !pre.data?.ok) {
    return { ok: false, status: pre.status, statusText: pre.statusText, data: pre.data };
  }

  const list = pre.data!.presigned;
  if (!Array.isArray(list) || list.length !== selected.length) {
    return { ok: false, status: 500, statusText: "Server Error", data: { ok: false, error: "SERVER-ERROR", message: "presign 개수 불일치" } };
  }

  // 2) 각 파일 S3 PUT
  const uploadedKeys: string[] = [];
  for (let i = 0; i < selected.length; i++) {
    await putToS3(list[i].url, selected[i], list[i].headers);
    uploadedKeys.push(list[i].key);
  }

  // 3) 메타 확정
  const filesPayload = selected.map((f, i) => ({ key: uploadedKeys[i], contentType: f.type || "application/octet-stream", size: f.size }));

  const resp = callJSON(`${DEV_API_GATEWAY}/${ENDPOINTS.myRole}`, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: { role: input.role, message: input.message ?? "", fileMetas: filesPayload },
  });

  return resp;
}

export type FileMetaInput =
    { key: string; contentType: string; size: number };

export type ProductCreateInput =
    { name: string; description: string; quantity: number;
      price: number; images: FileMetaInput[]; certificates: FileMetaInput[]
    };

export async function apiProduct(input: ProductCreateInput) {
  return callJSON(`${ENDPOINTS.products}`,
      { method: METHOD.post, credentials: "omit", headers: { "Content-Type": "application/json", ...authHeaders() }, body: input });
}

export async function apiProductDetail(id: number) {
  return callJSON(`${ENDPOINTS.productDetails(id)}`,
      { method: METHOD.get, credentials: "omit", headers: { ...authHeaders() } });
}

export type OrderCreateInput = { productId: number; quantity: number };

export async function apiOrderCreate(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`,
      { method: METHOD.post, credentials: "omit", headers: { ...authHeaders() }, body: input });
}

export async function apiPaymentsMe() {
  return callJSON(`${ENDPOINTS.payments}`,
      { method: METHOD.get, credentials: "omit", headers: { ...authHeaders() } });
}
