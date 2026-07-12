import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { PatchRoleRequest, PatchRoleResponse } from "../types";

export async function patchRole(
  accessToken: string,
  request: PatchRoleRequest,
): Promise<PatchRoleResponse> {
  const response = await fetch(new URL("/v1/users/role", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return readStandardResponse<PatchRoleResponse>(response, "Patch role");
}
