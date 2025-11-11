// src/features/devPanel/api/users/resp.ts
export type Me = {
  name: string;
  nickname: string;
  phoneNumber: string;
  email: string;
  address: string;
  role: string;
  ver: number;
  sub: string;
};

export type ApiResult<T> = {
  ok: boolean;
  status: number;
  statusText: string;
  data: T | null | unknown;
};
