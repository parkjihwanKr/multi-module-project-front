export const DEV_API_GATEWAY = "https://api.prod.memeowhub.com ";
export const COGNITO_DOMAIN = "https://dev.auth.ap-northeast-2.amazoncognito.com";
export const COGNITO_CLIENT_ID = "3cl5co374t00o6nuurgiu4qco0";

// 엔드포인트 경로 집합
export const ENDPOINTS = {
  home: "https://prod.memeowhub.com /",
  myInfo: "v1/users/me",
  presign: "v1/users/proof/presign",
  myRole: "v1/users/me/role",
  logout: "v1/auth/logout",
  loginCallback: "/login/callback",
  refresh : "v1/auth/refresh",
  product : `v1/products/one`,
  products : `v1/products`,
  productFiles : `v1/products/files`,
  summarizedProducts : `v1/products/summarized`,
  productDetails: (id: string) => `v1/products/${id}`,
  prepareOrdersOverwrite: (
      productId: string,
      overwriteExisting: string,
      price: string,
      quantity: string
  ) =>
      `v1/products/${productId}/orders/prepare` +
      `?overwriteExisting=${overwriteExisting}` +
      `&price=${price}` +
      `&qty=${quantity}`,

  orders: "v1/orders/one",
  payments: "v1/payments",
  callback: "https://api.prod.memeowhub.com /v1/auth/callback",
  cdn: "https://cdn.prod.memeowhub.com ",
};

export const COOKIE_DOMAIN = ".memeowhub.com";

export const METHOD = {
  get: "GET", post: "POST", patch: "PATCH", delete: "DELETE", update: "UPDATE", put: "PUT"
};

// URL 보정 유틸
export function resolveUrl(path: string): string {
  // 이미 절대 URL이면 그대로 반환
  if (path.startsWith("http")) {
    return path;
  }
  // 상대 경로면 API_BASE 붙이기
  return `${DEV_API_GATEWAY}/${path.replace(/^\/+/, "")}`;
}

// src/features/devPanel/api/env.ts (요점만)
export function getRedirectUrl(
    provider: "kakao" | "naver" | "google" = "kakao"
): string {
  // CSRF 방지 state
  const state = crypto.getRandomValues(new Uint32Array(1))[0].toString(16);

  if (provider === "kakao") {
    // Cognito Hosted UI (예시): scope에 offline_access 포함 시 refresh_token 발급
    const scope = "openid email phone offline_access";
    const u = new URL("/oauth2/authorize", COGNITO_DOMAIN);
    u.search = new URLSearchParams({
      response_type: "code",
      client_id: COGNITO_CLIENT_ID,
      redirect_uri: ENDPOINTS.callback, // ★ 서버 콜백
      scope,
      state,
    }).toString();
    return u.toString();
  }

  // TODO: naver/google 준비 시 각 프로바이더별 authorize URL 구성
  return "";
}

/** (호환용 별칭) kakao 전용 */
export function getKakaoRedirectUrl(): string {
  return getRedirectUrl("kakao");
}