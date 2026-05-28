import type { AuthSession } from "./authTypes";

const DEFAULT_API_GATEWAY = "https://api.dev.baegobiseu.com";
const DEFAULT_COGNITO_DOMAIN = "https://dev.auth.ap-northeast-2.amazoncognito.com";
const DEFAULT_COGNITO_CLIENT_ID = "3cl5co374t00o6nuurgiu4qco0";

export const API_GATEWAY = withoutTrailingSlash(import.meta.env.VITE_API_GATEWAY || DEFAULT_API_GATEWAY);
export const COGNITO_DOMAIN = withoutTrailingSlash(
  import.meta.env.VITE_COGNITO_DOMAIN || DEFAULT_COGNITO_DOMAIN,
);
export const COGNITO_CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID || DEFAULT_COGNITO_CLIENT_ID;
export const AUTH_CALLBACK_URL = import.meta.env.VITE_AUTH_CALLBACK_URL || `${API_GATEWAY}/v1/auth/callback`;
export const AUTH_LOGOUT_URL = `${API_GATEWAY}/v1/auth/logout`;
export const AUTH_REFRESH_URL = `${API_GATEWAY}/v1/auth/refresh`;
export const AUTH_SCOPE = "openid email phone offline_access";
export const guestSession: AuthSession = {
  isLoggedIn: false,
  username: "게스트 사용자",
};

function withoutTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}
