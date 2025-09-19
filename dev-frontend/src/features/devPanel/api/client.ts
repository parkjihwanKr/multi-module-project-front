import { DEV_API_GATEWAY, ENDPOINTS, resolveUrl } from "./env";
import { fetchJSON, ApiError } from "./http";

let ACCESS_TOKEN_MEMORY: string | null = null;
export function setAccessToken(token: string | null) { ACCESS_TOKEN_MEMORY = token; }
export function getAccessToken(): string | null { return ACCESS_TOKEN_MEMORY; }
export function clearAuthMemory() { ACCESS_TOKEN_MEMORY = null; }

// Authorization 헤더 부착
function authHeaders(): Record<string, string> {
  const t = getAccessToken();
  if (t) return { Authorization: `Bearer ${t}` };
  else {
    console.warn("Access token is not in memory");
    return {};
  }
}

// 리프레시 중복 호출 방지(동시 요청 큐)
let refreshPromise: Promise<string | null> | null = null;

async function completeHostedUiLogin() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (!code) throw new Error("missing code");

  // 서버는 지금 GET으로 code 받도록 되어 있으니 그대로 사용
  const res = await fetch(
      `https://api.dev.baegobiseu.com/v1/auth/callback?code=${encodeURIComponent(code)}`,
      { method: "GET", credentials: "include" }
  );
  if (!res.ok) throw new Error(`callback failed: ${res.status}`);

  const data = await res.json();
  setAccessToken(data?.accessToken ?? null);
  window.location.replace(`${ENDPOINTS.home}`);
}

completeHostedUiLogin().catch(console.error);

async function tryRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      // 세션 쿠키 보내기 위해 credentials: 'include'
      const url = `${DEV_API_GATEWAY}/${ENDPOINTS.refresh}`;
      try {
        const data = await fetchJSON<any>(
            url, { method: "POST", credentials: "include" });
        const token = data?.accessToken ?? data?.access_token ?? null;
        setAccessToken(token);
        return getAccessToken();
      } catch {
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
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 419)) {
      if (triedRefresh) {
        // 이미 한 번 시도했으면 더 이상 반복하지 않음
        return { ok: false, status: e.status, statusText: e.statusText, data: (e.body as T) ?? null };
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
        ok: false, status: e.status,
        statusText: e.statusText, data: (e.body as T) ?? null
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
export async function apiMyInfo() {
  return callJSON<{ id: string; email: string; role: string }>(
      `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`,
      {
        method: "GET", credentials: 'include', headers: { ...authHeaders() },
      }
  );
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