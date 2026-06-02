import {
  AUTH_CALLBACK_URL,
  AUTH_LOGOUT_URL,
  AUTH_REFRESH_URL,
  AUTH_SCOPE,
  COGNITO_IDENTITY_PROVIDER_BY_AUTH_PROVIDER,
  COGNITO_CLIENT_ID,
  COGNITO_DOMAIN,
  guestSession,
} from "./authConfig";
import { AUTH_PROVIDER, HTTP_METHOD, REQUEST_CREDENTIALS } from "../constants/authConstants";
import type { AuthProvider, AuthSession, RefreshResponse, StandardResponse } from "../types";
export type { AuthProvider, AuthSession } from "../types";
export { guestSession } from "./authConfig";

export function getLoginRedirectUrl(provider: AuthProvider = AUTH_PROVIDER.KAKAO): string {
  const state = crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
  const identityProvider = COGNITO_IDENTITY_PROVIDER_BY_AUTH_PROVIDER[provider];
  const url = new URL("/oauth2/authorize", COGNITO_DOMAIN);

  url.search = new URLSearchParams({
    response_type: "code",
    client_id: COGNITO_CLIENT_ID,
    redirect_uri: AUTH_CALLBACK_URL,
    scope: AUTH_SCOPE,
    state,
    identity_provider: identityProvider,
  }).toString();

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
  try {
    const refreshResponse = await requestRefreshSession();
    return Boolean(refreshResponse.sessionId);
  } catch {
    return false;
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

  if (!payload.ok || !payload.data) {
    throw new Error("Refresh failed: invalid response");
  }

  return payload.data;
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
