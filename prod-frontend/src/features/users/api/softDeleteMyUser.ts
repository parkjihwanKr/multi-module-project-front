import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import { HttpError } from "../../auth/api/HttpError";

export async function softDeleteMyUser(accessToken: string) {
  const response = await fetch(new URL("/v1/users/softDelete", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new HttpError(`Soft delete user failed: ${response.status} ${response.statusText}`, response.status);
  }

  const payload = (await response.json()) as StandardResponse<null>;

  if (!payload.ok) {
    throw new Error("Soft delete user failed: invalid response");
  }
}
