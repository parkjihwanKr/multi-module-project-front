import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import { HttpError } from "../../auth/api/HttpError";
import type { MyPageResponse } from "../types";

export async function getMyPage(accessToken: string): Promise<MyPageResponse> {
  const response = await fetch(new URL("/v1/my-page", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new HttpError(`Get my page failed: ${response.status} ${response.statusText}`, response.status);
  }

  const payload = (await response.json()) as StandardResponse<MyPageResponse>;
  const data = unwrapStandardResponse(payload);

  if (!data) {
    throw new Error("Get my page failed: invalid response");
  }

  return data;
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
