import type { AUTH_PROVIDER } from "../constants/authConstants";

export type AuthProvider = (typeof AUTH_PROVIDER)[keyof typeof AUTH_PROVIDER];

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
