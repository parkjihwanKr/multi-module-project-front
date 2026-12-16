import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

type RequestJsonOptions = {
  body?: unknown;
  headers?: Record<string, string>;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  searchParams?: Record<string, string | number | boolean | null | undefined>;
  showSuccess?: boolean;
  suppressErrorModal?: boolean;
};

export async function requestPromotionJson<T>(
  path: string,
  { body, headers, method = "GET", searchParams, showSuccess, suppressErrorModal }: RequestJsonOptions = {},
): Promise<T> {
  const url = new URL(path, API_GATEWAY);

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, {
    method,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      ...headers,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  return readStandardResponse<T>(response, "Promotion API request", {
    showSuccess: showSuccess ?? method !== "GET",
    suppressErrorModal,
  });
}
