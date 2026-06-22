import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import type { PatchMyInfoRequest, PatchMyInfoResponse } from "../types";

export async function patchMyInfo(
  accessToken: string,
  request: PatchMyInfoRequest,
): Promise<PatchMyInfoResponse> {
  const response = await fetch(new URL("/v1/users/me", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new HttpError(`Patch my info failed: ${response.status} ${response.statusText}`, response.status);
  }

  const payload = (await response.json()) as StandardResponse<PatchMyInfoResponse>;
  const data = unwrapStandardResponse(payload);
  if (!data) {
    throw new Error("Patch my info failed: invalid response");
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
