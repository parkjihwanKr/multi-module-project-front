import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export async function deleteNotifications(accessToken: string, idList: string[]): Promise<void> {
  const response = await fetch(new URL("/v1/notifications/", API_GATEWAY), {
    method: "DELETE",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idList }),
  });

  await readStandardResponse<null>(response, "Delete notifications", {
    allowEmptyData: true,
    showSuccess: true,
  });
}
