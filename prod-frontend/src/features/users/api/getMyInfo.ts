import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { MyInfo } from "../types";

export async function getMyInfo(accessToken: string): Promise<MyInfo> {
  const response = await fetch(new URL("/v1/users/me", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return readStandardResponse<MyInfo>(response, "Get my info");
}
