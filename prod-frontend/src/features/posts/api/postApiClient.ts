import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

type PostJsonOptions = {
  body?: unknown;
  showSuccess?: boolean;
  suppressErrorModal?: boolean;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
};

export async function requestPostJson<T>(path: string, {
  body, method = "GET", showSuccess = method !== "GET", suppressErrorModal = false,
}: PostJsonOptions = {}): Promise<T> {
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

  return readStandardResponse<T>(response, "Post API request", { showSuccess, suppressErrorModal });
}
