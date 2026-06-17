import type { AuthSession } from "../types";
import { AUTH_PROVIDER } from "../constants/authConstants";

const DEFAULT_API_GATEWAY = "https://api.prod.memeowhub.com ";
// TODO: backend Cognito UserPool Hosted UI domain으로 교체한다.
const DEFAULT_COGNITO_DOMAIN = "https://todo-cognito-domain.auth.ap-northeast-2.amazoncognito.com";
// TODO: backend에서 사용하는 Cognito App Client ID로 교체한다.
const DEFAULT_COGNITO_CLIENT_ID = "todo-cognito-client-id";

export const API_GATEWAY = withoutTrailingSlash(import.meta.env.VITE_API_GATEWAY || DEFAULT_API_GATEWAY);
export const COGNITO_DOMAIN = withoutTrailingSlash(
  import.meta.env.VITE_COGNITO_DOMAIN || DEFAULT_COGNITO_DOMAIN,
);
export const COGNITO_CLIENT_ID = import.meta.env.VITE_COGNITO_CLIENT_ID || DEFAULT_COGNITO_CLIENT_ID;
// TODO: backend callback route가 바뀌면 VITE_AUTH_CALLBACK_URL 또는 기본값을 함께 수정한다.
export const AUTH_CALLBACK_URL = import.meta.env.VITE_AUTH_CALLBACK_URL || `${API_GATEWAY}/v1/auth/callback`;
export const AUTH_LOGOUT_URL = `${API_GATEWAY}/v1/auth/logout`;
export const AUTH_REFRESH_URL = `${API_GATEWAY}/v1/auth/refresh`;
export const AUTH_SCOPE = "openid email phone offline_access";
export const COGNITO_IDENTITY_PROVIDER_BY_AUTH_PROVIDER = {
  [AUTH_PROVIDER.KAKAO]: import.meta.env.VITE_COGNITO_KAKAO_IDP || "Kakao",
  [AUTH_PROVIDER.NAVER]: import.meta.env.VITE_COGNITO_NAVER_IDP || "Naver",
  [AUTH_PROVIDER.GOOGLE]: import.meta.env.VITE_COGNITO_GOOGLE_IDP || "Google",
} as const;
export const guestSession: AuthSession = {
  isLoggedIn: false,
  nickname: "게스트 사용자",
  username: "게스트 사용자",
};

function withoutTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}
