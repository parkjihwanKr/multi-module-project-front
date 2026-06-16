import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import type { MyInfo } from "../types";

export async function getMyInfo(): Promise<MyInfo> {
  const response = await fetch(new URL("/v1/users/me", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Get my info failed: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as StandardResponse<MyInfo>;

  if (!payload.ok || !payload.data) {
    throw new Error("Get my info failed: invalid response");
  }

  return payload.data;
}
