import {
  AUTH_LOGIN_URL,
  AUTH_LOGOUT_URL,
  AUTH_REFRESH_URL,
  guestSession,
} from "./authConfig";
import { AUTH_PROVIDER, HTTP_METHOD, REQUEST_CREDENTIALS } from "../constants/authConstants";
import type {
  AuthProvider,
  AuthSession,
  RefreshResponse,
} from "../types";
import { readStandardResponse } from "./standardResponse";
export type { AuthProvider, AuthSession } from "../types";
export { guestSession } from "./authConfig";

let authSessionRequest: Promise<AuthSession> | null = null;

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

export function requestAuthSession(): Promise<AuthSession> {
  if (authSessionRequest) {
    return authSessionRequest;
  }

  authSessionRequest = loadAuthSession().finally(() => {
    authSessionRequest = null;
  });

  return authSessionRequest;
}

async function loadAuthSession(): Promise<AuthSession> {
  try {
    const refreshResponse = await requestRefreshSession();
    return toAuthSession(refreshResponse);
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
    // 실패 응답은 공통 StandardResponseErrorModal에서 일관되게 안내한다.
    await readStandardResponse<never>(response, "Logout");
    throw new Error(`Logout failed: ${response.status} ${response.statusText}`);
  }

  return guestSession;
}

async function requestRefreshSession(): Promise<RefreshResponse> {
  const response = await request(AUTH_REFRESH_URL, {
    method: HTTP_METHOD.POST,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
  });
  return readStandardResponse<RefreshResponse>(response, "Refresh", {
    suppressErrorModal: true,
  });
}

function toAuthSession(refresh: RefreshResponse): AuthSession {
  return {
    isLoggedIn: Boolean(refresh.sessionId),
    nickname: guestSession.nickname,
    username: guestSession.username,
    sessionId: refresh.sessionId,
  };
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });

  return response;
}
