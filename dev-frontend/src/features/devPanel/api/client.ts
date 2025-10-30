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

// 메모리에 토큰이 존재하지 않을 때
/*export async function ensureAccessToken(): Promise<string | null> {
  if (getAccessToken()) return getAccessToken();
  return await tryRefresh();
}*/

// Authorization 헤더 부착
function authHeaders(): Record<string, string> {
  const t = getAccessToken(); // 또는 getIdToken()
  const h: Record<string, string> = {};
  if (t) h.Authorization = `Bearer ${t}`;
  return h;
}

/*function usersApiAuthHeaders(): Record<string, string> {
  const t = getIdToken();
  const h: Record<string, string> = {};
  if (t) h.Authorization = `Bearer ${t}`;
  return h;
}*/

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
          // 헤더 추가
          headers: { "Content-Type": "text/plain" },
          body : ''
        });
        const token = data?.accessToken ?? data?.access_token ?? null;
        if  (token) {
          setAccessToken(token);
          console.timeEnd("auth tryRefresh");
          console.log("auth tryRefresh success (accessToken in memory)");
          return token;
        }
        setAccessToken(null);
        console.timeEnd("auth tryRefresh");
        console.log("auth tryRefresh no-token");
        return null;
      } catch (e){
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
        headers: { "Content-Type": "text/plain" }, // simple request
        body: "",                                   // 서버는 바디를 사용하지 않음
        signal: ctrl.signal,
      });

      // JSON 파싱 (비정상 바디도 안전하게 처리)
      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      const token: string | null =
          (data && (data.accessToken || data.access_token)) || null;

      if (res.ok && token) {
        setAccessToken(token);
        console.timeEnd("auth tryRefresh");
        console.log("auth tryRefresh success (accessToken in memory)");
        return token;
      }

      // 실패 케이스 (401/403/5xx/토큰 누락 등)
      setAccessToken(null);
      console.timeEnd("auth tryRefresh");
      console.log("auth tryRefresh no-token", res.status, data);
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };

  refreshInflight = (async () => {
    // 1차 시도
    const t1 = await run();
    if (t1) return t1;

    // 2차 짧은 재시도
    try {
      return await run();
    } finally {
      refreshInflight = null;
    }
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
  const merged = {
    ...opts,
    headers: { ...(opts.headers ?? {}), ...authHeaders() }, // 항상 최신 토큰 부착
  };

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
        // apiError에 대한 반환 방식 변경
        return {
          ok: false,
          status: status ?? 401,
          statusText: statusText ?? "Unauthorized",
          data: (e?.body as T) ?? null,
        };
      }
      // 액세스 토큰을 갱신 시도
      const newToken = await tryRefresh();
      if (newToken) {
        // 새 토큰으로 재시도 (Authorization 헤더는 위에서 매번 조립되므로 그대로 call)
        return callJSON<T>(url, opts, true);
      }
      // 리프레시 실패 → 인증 만료 처리
      return { ok: false, status: 401, statusText: "Unauthorized", data: null };
    }
    if (e instanceof ApiError) {
      return {
        ok: false,
        status: e.status,
        statusText: e.statusText,
        data: (e.body as T) ?? null,
      };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, status: 0, statusText: "Network Error", data: msg as unknown as T };
  }
}

export async function apiLogout() {
  const resp = await callJSON<null>(
      `${DEV_API_GATEWAY}/${ENDPOINTS.logout}`, // 절대 URL 사용도 OK
      { method: "POST", credentials: "include" }
  );
  if (resp.ok) clearAuthMemory();
  return resp;
}

/** 이하의 API 처리는 AccessToken을 통한 API GATEWAY JWT Authorizer 인증 흐름만 처리 */
// 내 정보 조회
type Me = {
  name: string; nickname:string; phoneNumber: string;
  email: string; address:string; role: string; ver: number };

// 단일형: apiMyInfo 안에서 직접 fetch + 401이면 tryRefresh 후 1회 재시도
export async function apiMyInfo() {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`;
  const ah = await authHeaders();

  return callJSON<Me>(url, {
    method: METHOD.get,
    credentials: "omit",
    headers: {...ah,}
  });
}

export async function apiPatchMyInfo(
    payload: { nickname: string; name:string; address: string; phoneNumber: string; ver:number }) {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`;
  const ah = await authHeaders();

  const res = await fetch(url, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...ah },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data?.ok !== false, status: res.status, data };
}

// presignResponseDto
export type RoleDocPresignRespItem = {
  key: string;
  url: string;
  headers?: Record<string, string>;
};

// ok : ture, sub : number.toString(), nickname : "아무개", { persigned : presignResponseDto }
export type RoleDocPresignBatchResp = {
  ok: boolean;
  sub?: string;
  nickname?: string;
  presigned: RoleDocPresignRespItem[];
};

export type UploadType = "role-doc" | "product-image" | "product-cert";

export type PresignInputItem = {
  filename: string;
  size: number;
  mimeType: string;
  type: UploadType;
  productName?: string; // ← 상품 관련 업로드에만 전달
};

export async function apiPostPresignBatch(input: PresignInputItem[]) {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.presign}`; // 서버가 다건/다타입 처리
  return callJSON<{
    ok: boolean;
    presigned: { key: string; url: string; headers?: Record<string, string> }[];
  }>(url, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: { files: input }, // ← 여기에 type, productName 포함해서 보냄
  });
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

export async function apiRequestPatchMyRole(input: { role: string; message?: string; files: File[]; }) {
  const selected = (input.files ?? []).filter(f => f && f.size > 0).slice(0, 3);
  if (selected.length < 1) {
    return { ok: false, status: 400, statusText: "Bad Request", data: { ok:false, error:"VALIDATION-ERROR", message:"파일은 최소 1개 필요합니다." } };
  }

  // 1) presign 여러 개
  const metas: PresignInputItem[] = selected.map(f => ({
    filename: f.name,
    mimeType: f.type || "application/octet-stream",
    size: f.size,
    type: "role-doc" as const,
  }));
  console.debug("presign metas", metas);

  const pre = await apiPostPresignBatch(metas);
  if (!pre.ok || !pre.data?.ok) {
    return { ok:false, status: pre.status, statusText: pre.statusText, data: pre.data };
  }

  const list = pre.data!.presigned;
  if (!Array.isArray(list) || list.length !== selected.length) {
    return { ok:false, status: 500, statusText: "Server Error", data: { ok:false, error:"SERVER-ERROR", message:"presign 개수 불일치" } };
  }

  // 2) 각 파일 S3 PUT
  const uploadedKeys: string[] = [];
  for (let i = 0; i < selected.length; i++) {
    await putToS3(list[i].url, selected[i], list[i].headers);
    uploadedKeys.push(list[i].key);
  }

  // 3) 메타 확정
  const filesPayload = selected.map((f, i) => ({
    key: uploadedKeys[i],
    contentType: f.type || "application/octet-stream",
    size: f.size,
  }));

  const resp = callJSON(`${DEV_API_GATEWAY}/${ENDPOINTS.myRole}`, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: { role: input.role, message: input.message ?? "", fileMetas: filesPayload },
  });

  return resp;
}

// 관리자 상품 만들기

export type FileMetaInput = {
  key: string;
  contentType: string;
  size: number; // Long ↔ number
};

// --- (추가) 상품 생성 입력 DTO: 서버 ProductRequestDto.CreateDto와 동일 구조 ---
export type ProductCreateInput = {
  name: string;
  description: string;
  quantity: number; // Long ↔ number
  price: number;    // Long ↔ number (KRW)
  images: FileMetaInput[];
  certificates: FileMetaInput[];
};

// 관리자 상품 만들기
export async function apiProduct(input: ProductCreateInput) {
  return callJSON(`${ENDPOINTS.products}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: input,
  });
}

// 상품 상세
export async function apiProductDetail(id: number) {
  return callJSON(`${ENDPOINTS.productDetails(id)}`, {
    method: METHOD.get,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}

export type OrderCreateInput = { productId: number; quantity: number };

// 주문 생성
export async function apiOrderCreate(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
    body: input,
  });
}

// 내 결제 내역
export async function apiPaymentsMe() {
  return callJSON(`${ENDPOINTS.payments}`, {
    method: METHOD.get,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}
