import type { AUTH_PROVIDER } from "../constants/authConstants";

export type AuthProvider = (typeof AUTH_PROVIDER)[keyof typeof AUTH_PROVIDER];

export type AuthSession = {
  isLoggedIn: boolean;
  nickname?: string;
  username: string;
};

export type StandardResponse<T> = {
  statusCode: number;
  ok: boolean;
  data: T;
};

export type RefreshResponse = {
  message: string;
  sessionId: string;
  refreshTtlSec: number;
  cookieDomain?: string;
};
