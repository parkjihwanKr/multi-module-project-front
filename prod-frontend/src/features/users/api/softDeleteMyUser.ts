import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export async function softDeleteMyUser() {
  const response = await fetch(new URL("/v1/users/softDelete", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
    },
  });

  await readStandardResponse<null>(response, "Soft delete user", { allowEmptyData: true, showSuccess: true });
}
