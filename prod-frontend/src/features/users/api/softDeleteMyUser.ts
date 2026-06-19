import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";

export async function softDeleteMyUser() {
  const response = await fetch(new URL("/v1/users/softDelete", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Soft delete user failed: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as StandardResponse<null>;

  if (!payload.ok) {
    throw new Error("Soft delete user failed: invalid response");
  }
}
