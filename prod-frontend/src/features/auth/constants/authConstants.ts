export const HTTP_METHOD = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
} as const;

export const REQUEST_CREDENTIALS = {
  INCLUDE: "include",
  OMIT: "omit",
  SAME_ORIGIN: "same-origin",
} as const satisfies Record<string, RequestCredentials>;

export const AUTH_PROVIDER = {
  KAKAO: "kakao",
  NAVER: "naver",
  GOOGLE: "google",
} as const;
