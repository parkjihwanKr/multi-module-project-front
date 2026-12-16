import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

type OrderJsonOptions = {
  body?: unknown;
  credentials?: RequestCredentials;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  failureMessage?: string;
  showSuccess?: boolean;
  suppressErrorModal?: boolean;
};

export async function requestOrderJson<T>(
  path: string,
  {
    body,
    credentials = REQUEST_CREDENTIALS.INCLUDE,
    headers,
    idempotencyKey,
    method = "GET",
    failureMessage,
    showSuccess = method !== "GET",
    suppressErrorModal = false,
  }: OrderJsonOptions = {},
): Promise<T> {
  const response = await fetch(new URL(path, API_GATEWAY), {
    method,
    credentials,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return readStandardResponse<T>(response, "Order API request", {
    failureMessage,
    showSuccess,
    suppressErrorModal,
  });
}
