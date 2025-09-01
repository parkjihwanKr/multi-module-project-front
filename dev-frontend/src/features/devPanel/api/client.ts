// src/features/devPanel/api/client.ts

export const ENDPOINTS = {
  logout: "/v1/auth/logout",
  myInfo: "/v1/users/me",
  productDetail: (id: number) => `/v1/products/${id}`,
  orderCreate: "/v1/orders",
  payments: "/v1/payments/me",
};

// 공통 fetch 헬퍼
async function fetchText(input: RequestInfo, init?: RequestInit) {
  const res = await fetch(input, { credentials: "include", ...init });
  const text = await res.text();
  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    /* text 그대로 유지 */
  }
  return { ok: res.ok, status: res.status, statusText: res.statusText, data };
}

// Authorization 헤더(옵션)
function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const idToken =
      localStorage.getItem("ID_TOKEN") || localStorage.getItem("ACCESS_TOKEN");
  if (idToken) headers["Authorization"] = `Bearer ${idToken}`;
  return headers;
}

// 개별 API 함수들
export async function apiLogout() {
  return fetchText(ENDPOINTS.logout);
}

export async function apiMyInfo() {
  return fetchText(ENDPOINTS.myInfo, { headers: authHeaders() });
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
