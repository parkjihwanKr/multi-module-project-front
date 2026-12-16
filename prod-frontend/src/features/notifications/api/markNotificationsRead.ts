import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export async function markNotificationsRead(accessToken: string, idList: string[]): Promise<void> {
  const response = await fetch(new URL("/v1/notifications/read", API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idList }),
  });

  await readStandardResponse<string>(response, "Mark notifications read", {
    allowEmptyData: true,
    showSuccess: false,
  });
}
