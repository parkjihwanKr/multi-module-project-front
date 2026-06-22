import type { AUTH_PROVIDER } from "../constants/authConstants";

export type AuthProvider = (typeof AUTH_PROVIDER)[keyof typeof AUTH_PROVIDER];
export type AuthStatus = "checking" | "authenticated" | "guest";

export type AccessTokenClaims = {
  sub?: string;
  token_use?: string;
  scope?: string;
  client_id?: string;
  username?: string;
  iss?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
  jti?: string;
  origin_jti?: string;
  event_id?: string;
  [claim: string]: string | number | boolean | string[] | undefined;
};

export type AuthSession = {
  isLoggedIn: boolean;
  nickname?: string;
  username: string;
  sessionId?: string;
  accessToken?: string;
};

export type StandardResponse<T> = {
  statusCode: number;
  ok: boolean;
  data: T;
};

export type RefreshResponse = {
  message: string;
  sessionId: string;
  accessToken?: string;
  refreshTtlSec: number;
  cookieDomain?: string;
};

export type AuthUserResponse = {
  name: string;
  nickname: string;
  phoneNumber: string;
  address: string;
  email: string;
};
