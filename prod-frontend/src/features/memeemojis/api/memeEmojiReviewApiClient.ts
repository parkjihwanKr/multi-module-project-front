import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

type MemeEmojiJsonOptions = {
  accessToken?: string;
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
};

export async function requestMemeEmojiJson<T>(
  path: string,
  { accessToken: _accessToken, body, method = "GET" }: MemeEmojiJsonOptions = {},
): Promise<T> {
  const response = await fetch(new URL(path, API_GATEWAY), {
    method,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return readStandardResponse<T>(response, "Meme emoji API request");
}
