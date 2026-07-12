import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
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

  return readStandardResponse<MyPageResponse>(response, "Get my page");
}
