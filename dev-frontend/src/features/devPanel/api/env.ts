export const DEV_API_GATEWAY = "https://api.dev.baegobiseu.com";

// 엔드포인트 경로 집합
export const ENDPOINTS = {
  home: "https://dev.baegobiseu.com/",
  myInfo: "v1/users/me",
  logout: "v1/auth/logout",
  login: "v1/auth/login",
  refresh : "v1/auth/refresh",
  productDetails: (id: number) => `v1/products/${id}`,
  orders: "v1/orders",
  payments: "v1/payments",
  redirectUrl:
      "https://auth.dev.baegobiseu.com/login/continue?client_id=3cl5co374t00o6nuurgiu4qco0&response_type=code&scope=email+openid+phone&redirect_uri=https%3A%2F%2Fapi.dev.baegobiseu.com%2Fv1%2Fauth%2Fcallback"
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