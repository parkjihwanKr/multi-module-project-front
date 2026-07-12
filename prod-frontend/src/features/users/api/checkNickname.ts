import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { CheckNicknameResponse } from "../types";

export async function checkNickname(
  accessToken: string,
  userId: string,
  nickname: string,
): Promise<CheckNicknameResponse> {
  const url = new URL(`/v1/users/${encodeURIComponent(userId)}`, API_GATEWAY);
  url.searchParams.set("nickname", nickname);

  const response = await fetch(url, {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return readStandardResponse<CheckNicknameResponse>(response, "Check nickname");
}
