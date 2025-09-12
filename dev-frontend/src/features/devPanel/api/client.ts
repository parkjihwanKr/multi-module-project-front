// src/features/devPanel/api/client.ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export const DEV_API_GATEWAY
    = "https://api.dev.baegobiseu.com";

export const ENDPOINTS = {
  logout: "v1/auth/logout",
  myInfo: "v1/users/me",
  productDetail: (id: number) => `v1/products/${id}`,
  orderCreate: "v1/orders",
  payments: "v1/payments/me",
};

function resolveUrl(input: RequestInfo): RequestInfo {
  if (typeof input === "string" && input.startsWith("/")) {
    return `${API_BASE}${input}`;
  }
  return input;
}

// 삭제 예정
export function clearAuthTokens() {
  localStorage.removeItem("ACCESS_TOKEN");
  localStorage.removeItem("ID_TOKEN");
  localStorage.removeItem("REFRESH_TOKEN");
}

let ACCESS_TOKEN_MEMORY: string | null = null;

export function setAccessToken(token: string | null) {
  ACCESS_TOKEN_MEMORY = token;
}

export function getAccessToken(): string | null {
  return ACCESS_TOKEN_MEMORY;
}

// 필요하면 메모리 클리어 헬퍼
export function clearAuthMemory() {
  ACCESS_TOKEN_MEMORY = null;
}

// 공통 fetch 헬퍼 (텍스트/JSON 자동 파싱)
async function fetchText(input: RequestInfo, init?: RequestInit) {
  const req: RequestInit = {
    credentials: "include",
    ...init,
  };
  const res = await fetch(resolveUrl(input), req);
  const text = await res.text();

  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    /* JSON이 아니면 그대로 텍스트 유지 */
  }

  return { ok: res.ok, status: res.status, statusText: res.statusText, data };
}

// Authorization 헤더(옵션)
function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const idToken = getAccessToken(); // ← localStorage 대신 메모리 사용
  if (idToken) headers.Authorization = `Bearer ${idToken}`;
  return headers;
}

// ===== 개별 API 함수들 =====
export async function apiLogout() {
  const res
      = await fetch(resolveUrl(DEV_API_GATEWAY+"/"+ENDPOINTS.logout), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  clearAuthMemory();
  alert("test");
  return { ok: res.ok, status: res.status, statusText: res.statusText, data: null };
}

export async function apiMyInfo() {
  // 공통 래퍼가 URL 붙이기/파싱/Envelope을 모두 처리
  // return fetchText(ENDPOINTS.myInfo, { headers: authHeaders() });
  const res
      = await fetch(resolveUrl(DEV_API_GATEWAY+"/"+ENDPOINTS.myInfo), {
    method: "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  return { ok: res.ok, status: res.status, statusText: res.statusText, data: null };
}

export async function apiProductDetail(id: number) {
  return fetchText(ENDPOINTS.productDetail(id), { headers: authHeaders() });
}

export type OrderCreateInput = { productId: number; quantity: number };

export async function apiOrderCreate(input: OrderCreateInput) {
  return fetchText(ENDPOINTS.orderCreate, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
}

export async function apiPaymentsMe() {
  return fetchText(ENDPOINTS.payments, { headers: authHeaders() });
}
