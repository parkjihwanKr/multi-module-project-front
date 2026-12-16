import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type MemeNameAvailabilityResponse = {
  message: string;
};

export async function checkMemeNameAvailability(
  accessToken: string,
  name: string,
): Promise<MemeNameAvailabilityResponse> {
  const url = new URL("/v1/memes/duplicate", API_GATEWAY);
  url.searchParams.set("name", name);

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    await readStandardResponse<never>(response, "Check meme name availability");
    throw new HttpError("밈 이름 중복 확인에 실패했습니다.", response.status);
  }

  return { message: toMessage(await response.text()) };
}

function toMessage(text: string) {
  if (!text) return "해당 밈 이름을 사용할 수 있습니다.";

  try {
    const parsed = JSON.parse(text) as unknown;
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object" && "data" in parsed) {
      const data = (parsed as { data?: unknown }).data;
      if (typeof data === "string") return data;
    }
  } catch {
    return text;
  }

  return "해당 밈 이름을 사용할 수 있습니다.";
}
