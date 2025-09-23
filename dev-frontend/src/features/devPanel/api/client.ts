import { DEV_API_GATEWAY, ENDPOINTS, resolveUrl } from "./env";
import { fetchJSON, ApiError } from "./http";

let ACCESS_TOKEN_MEMORY: string | null = null;
let ID_TOKEN_MEMORY: string | null = null;
export function setAccessToken(token: string | null) {
  ACCESS_TOKEN_MEMORY = token;
}
export function setIdToken(token: string | null) {
  ID_TOKEN_MEMORY = token;
}

export function getAccessToken(): string | null {
  return ACCESS_TOKEN_MEMORY;
}

export function getIdToken() {
  return ID_TOKEN_MEMORY;
}

export function clearAuthMemory() { ACCESS_TOKEN_MEMORY = null; }

// 메모리에 토큰이 존재하지 않을 때
export async function ensureAccessToken(): Promise<string | null> {
  if (getAccessToken()) return getAccessToken();
  return await tryRefresh();
}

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
        console.log("[auth] tryRefresh → POST", url);
        const data = await fetchJSON<any>(url, {
          method: "POST",
          credentials: "include",
          // 헤더 추가
          headers: { "Content-Type": "application/json" },
        });
        const token = data?.accessToken ?? data?.access_token ?? null;
        if (token) {
          setAccessToken(token);
          console.log("tryRefresh success (accessToken in memory)");
          return token;
        }
        setAccessToken(null);
        console.log("tryRefresh no-token");
        return null;
      } catch (e){
        console.log("tryRefresh fail", e);
        setAccessToken(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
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
    const data = await fetchJSON<T>(url, merged);
    return { ok: true, status: 200, statusText: "OK", data };
  } catch (e: any) {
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
type Me = { sub: string; phone: string; email: string; role: string };

// 단일형: apiMyInfo 안에서 직접 fetch + 401이면 tryRefresh 후 1회 재시도
export async function apiMyInfo(): Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  data: Me | { message?: string } | null;
}> {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`;

  console.log("readMyInfo ....");
  console.log("url : ", url);
  // 실제 호출을 묶는 클로저 (토큰은 매번 최신 메모리에서 읽어붙임)
  const doCall = async () => {
    const access = getAccessToken();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    console.log("accessToken : ",access);
    if (access) headers.Authorization = `Bearer ${access}`;

    // 디버깅: Authorization 부착 여부 확인
    console.debug(
        "[apiMyInfo] → GET",
        url,
        "auth?",
        headers.Authorization
            ? headers.Authorization.slice(0, 8) + "...(" + headers.Authorization.length + ")"
            : "none"
    );

    return fetch(url, {
      method: "GET",
      credentials: "include",
      headers,
    });
  };

  // 1차 호출
  let res = await doCall();

  // 401이면 1회에 한해 refresh 시도 → 재호출
  if (res.status === 401) {
    console.log("apiMyInfo status 401 → tryRefresh()");
    const newToken = await tryRefresh(); // 성공 시 setAccessToken 호출됨
    if (newToken) {
      res = await doCall();
    }
  }

  // 응답 바디 파싱(성공/실패 공통)
  let body: any = null;
  try {
    const txt = await res.text();
    body = txt ? JSON.parse(txt) : null;
  } catch {
    /* ignore parse error; body stays as text/null */
  }

  console.log(res);
  console.log("res.status : ",res.status);
  if (!res.ok) {
    return { ok: false, status: res.status, statusText: res.statusText, data: body };
  }
  return { ok: true, status: 200, statusText: "OK", data: body as Me };
}

// 상품 상세
export async function apiProductDetail(id: number) {
  return callJSON(`${ENDPOINTS.productDetails(id)}`, {
    method: "GET",
    credentials: 'omit',
    headers: { ...authHeaders() },
  });
}

export type OrderCreateInput = { productId: number; quantity: number };

// 주문 생성
export async function apiOrderCreate(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: "POST",
    credentials: 'omit',
    headers: { ...authHeaders() },
    body: input,
  });
}

// 내 결제 내역
export async function apiPaymentsMe() {
  return callJSON(`${ENDPOINTS.payments}`, {
    method: "GET",
    credentials: "include",
    headers: { ...authHeaders() },
  });
}