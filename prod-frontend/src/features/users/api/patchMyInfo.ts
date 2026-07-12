import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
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

  return readStandardResponse<PatchMyInfoResponse>(response, "Patch my info");
}
