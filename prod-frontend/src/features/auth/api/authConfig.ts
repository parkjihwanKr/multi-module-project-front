import type { AuthSession } from "../types";

const DEFAULT_API_GATEWAY = "https://api.prod.memeowhub.com";

export const API_GATEWAY = withoutTrailingSlash(
    import.meta.env.VITE_API_GATEWAY ||
    import.meta.env.VITE_API_BASE_URL ||
    DEFAULT_API_GATEWAY,
);

export const AUTH_LOGIN_URL = `${API_GATEWAY}/v1/auth/login`;
export const AUTH_LOGOUT_URL = `${API_GATEWAY}/v1/auth/logout`;
export const AUTH_REFRESH_URL = `${API_GATEWAY}/v1/auth/refresh`;
export const AUTH_MY_INFO_URL = `${API_GATEWAY}/v1/users/me`;

export const guestSession: AuthSession = {
  isLoggedIn: false,
  nickname: "게스트 사용자",
  username: "게스트 사용자",
};

function withoutTrailingSlash(value: string): string {
  return value.trim().replace(/\/+$/, "");
}