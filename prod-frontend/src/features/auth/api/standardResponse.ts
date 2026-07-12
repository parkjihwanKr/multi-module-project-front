import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import type { StandardResponse } from "../types";
import { HttpError } from "./HttpError";

type ReadStandardResponseOptions = {
  allowEmptyData?: boolean;
};

export async function readStandardResponse<T>(
  response: Response,
  requestName: string,
  { allowEmptyData = false }: ReadStandardResponseOptions = {},
): Promise<T> {
  let payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>;

  try {
    payload = (await response.json()) as StandardResponse<T> | StandardResponse<StandardResponse<T>>;
  } catch {
    throw new HttpError(`${requestName} failed: ${response.status} ${response.statusText}`, response.status);
  }

  const status = payload.statusCode ?? response.status;
  if (status === 400) {
    const message = getErrorMessage(payload.data) ?? `${requestName} failed.`;
    showStandardResponseError(message);
    throw new HttpError(message, status);
  }

  if (!response.ok) {
    throw new HttpError(`${requestName} failed: ${response.status} ${response.statusText}`, response.status);
  }

  if (!payload.ok) {
    throw new HttpError(`${requestName} failed: invalid response`, status);
  }

  const data = unwrapStandardResponse(payload);
  if (!allowEmptyData && (data === null || data === undefined)) {
    throw new HttpError(`${requestName} failed: invalid response`, status);
  }

  return data as T;
}

function unwrapStandardResponse<T>(payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>): T | null {
  const nested = payload.data as T | StandardResponse<T>;
  return isStandardResponse(nested) ? (nested.ok ? nested.data : null) : nested;
}

function getErrorMessage(data: unknown): string | null {
  const unwrappedData = isStandardResponse(data) ? data.data : data;
  if (!unwrappedData || typeof unwrappedData !== "object") {
    return null;
  }

  const message = (unwrappedData as { message?: unknown }).message;
  return typeof message === "string" && message.trim() ? message : null;
}

function isStandardResponse<T>(value: T | StandardResponse<T>): value is StandardResponse<T> {
  return Boolean(
    value &&
      typeof value === "object" &&
      "ok" in value &&
      "statusCode" in value &&
      "data" in value,
  );
}
