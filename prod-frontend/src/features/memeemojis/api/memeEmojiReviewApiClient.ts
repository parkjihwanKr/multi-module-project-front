import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";

type MemeEmojiJsonOptions = {
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
};

export async function requestMemeEmojiJson<T>(
  path: string,
  { body, method = "GET" }: MemeEmojiJsonOptions = {},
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

  if (!response.ok) {
    throw new Error(`Meme emoji API request failed: ${response.status} ${response.statusText}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json()) as StandardResponse<T>;

  if (!payload.ok) {
    throw new Error("Meme emoji API request failed: invalid response");
  }

  return payload.data;
}
