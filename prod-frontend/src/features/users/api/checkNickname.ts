import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import type { CheckNicknameResponse } from "../types";

export async function checkNickname(
  accessToken: string,
  userId: string,
  nickname: string,
): Promise<CheckNicknameResponse> {
  const url = new URL(`/v1/users/${encodeURIComponent(userId)}`, API_GATEWAY);
  url.searchParams.set("nickname", nickname);

  const response = await fetch(url, {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new HttpError(`Check nickname failed: ${response.status} ${response.statusText}`, response.status);
  }

  const payload = (await response.json()) as StandardResponse<CheckNicknameResponse>;
  const data = unwrapStandardResponse(payload);
  if (!data) {
    throw new Error("Check nickname failed: invalid response");
  }

  return data;
}

function unwrapStandardResponse<T>(payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>): T | null {
  if (!payload.ok || !payload.data) return null;
  const nested = payload.data as T | StandardResponse<T>;
  return isStandardResponse(nested) ? (nested.ok ? nested.data : null) : nested;
}

function isStandardResponse<T>(value: T | StandardResponse<T>): value is StandardResponse<T> {
  return Boolean(value && typeof value === "object" && "ok" in value && "statusCode" in value && "data" in value);
}
