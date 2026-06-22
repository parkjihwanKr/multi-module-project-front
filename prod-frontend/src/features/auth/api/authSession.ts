import {
  AUTH_LOGIN_URL,
  AUTH_LOGOUT_URL,
  AUTH_MY_INFO_URL,
  AUTH_REFRESH_URL,
  guestSession,
} from "./authConfig";
import { AUTH_PROVIDER, HTTP_METHOD, REQUEST_CREDENTIALS } from "../constants/authConstants";
import type {
  AuthProvider,
  AuthSession,
  AuthUserResponse,
  RefreshResponse,
  StandardResponse,
} from "../types";
export type { AuthProvider, AuthSession } from "../types";
export { guestSession } from "./authConfig";

export type AuthSessionRequestOptions = {
  includeMyInfo?: boolean;
};

export function getLoginRedirectUrl(provider: AuthProvider = AUTH_PROVIDER.KAKAO): string {
  const url = new URL(AUTH_LOGIN_URL);
  url.searchParams.set("provider", provider);

  return url.toString();
}

export function requestLogin(provider: AuthProvider = AUTH_PROVIDER.KAKAO) {
  const redirectUrl = getLoginRedirectUrl(provider);

  if (!redirectUrl) {
    return false;
  }

  window.location.replace(redirectUrl);
  return true;
}

export async function checkLoginStatus(): Promise<boolean> {
  const session = await requestAuthSession();
  return session.isLoggedIn;
}

export async function requestAuthSession(
  { includeMyInfo = false }: AuthSessionRequestOptions = {},
): Promise<AuthSession> {
  try {
    const refreshResponse = await requestRefreshSession();
    const userResponse = includeMyInfo ? await requestMyInfo() : undefined;
    return toAuthSession(refreshResponse, userResponse);
  } catch {
    return guestSession;
  }
}

export async function requestLogout(): Promise<AuthSession> {
  const response = await fetch(AUTH_LOGOUT_URL, {
    method: HTTP_METHOD.POST,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
  });

  if (!response.ok) {
    throw new Error(`Logout failed: ${response.status} ${response.statusText}`);
  }

  return guestSession;
}

async function requestRefreshSession(): Promise<RefreshResponse> {
  const payload = await requestJson<StandardResponse<RefreshResponse>>(AUTH_REFRESH_URL, {
    method: HTTP_METHOD.POST,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
  });

  const data = unwrapStandardResponse(payload);

  if (!data) {
    throw new Error("Refresh failed: invalid response");
  }

  return data;
}

export async function requestMyInfo(): Promise<AuthUserResponse> {
  const payload = await requestJson<StandardResponse<AuthUserResponse>>(AUTH_MY_INFO_URL, {
    method: HTTP_METHOD.GET,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
  });

  const data = unwrapStandardResponse(payload);

  if (!data) {
    throw new Error("Get my info failed: invalid response");
  }

  return data;
}

function toAuthSession(refresh: RefreshResponse, user?: AuthUserResponse): AuthSession {
  return {
    isLoggedIn: Boolean(refresh.sessionId),
    nickname: user?.nickname ?? guestSession.nickname,
    username: user?.nickname || user?.name || user?.email || guestSession.username,
    sessionId: refresh.sessionId,
    accessToken: refresh.accessToken,
  };
}

function unwrapStandardResponse<T>(payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>): T | null {
  if (!payload.ok || !payload.data) {
    return null;
  }

  const nested = payload.data as T | StandardResponse<T>;
  if (isStandardResponse(nested)) {
    return nested.ok ? nested.data : null;
  }

  return nested;
}

function isStandardResponse<T>(value: T | StandardResponse<T>): value is StandardResponse<T> {
  return Boolean(
    value &&
      typeof value === "object" &&
      "ok" in value &&
      "statusCode" in value &&
      "data" in value,
  );
}

async function requestJson<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}
