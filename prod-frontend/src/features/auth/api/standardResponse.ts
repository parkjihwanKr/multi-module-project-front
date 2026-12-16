import { showStandardResponseError, type StandardResponseError } from "../../../components/StandardResponseErrorModal";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import type { StandardResponse } from "../types";
import { HttpError } from "./HttpError";

const NOT_FOUND_MESSAGE = "해당하는 도메인을 찾을 수 없습니다.";

type ReadStandardResponseOptions = {
  allowEmptyData?: boolean;
  failureMessage?: string;
  suppressErrorModal?: boolean;
  showSuccess?: boolean;
};

export async function readStandardResponse<T>(
  response: Response,
  requestName: string,
  { allowEmptyData = false, failureMessage, suppressErrorModal = false, showSuccess = false }: ReadStandardResponseOptions = {},
): Promise<T> {
  let payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>;

  try {
    const parsedPayload = await response.json() as unknown;
    if (typeof parsedPayload === "string") {
      throw new HttpError(
        failureMessage ?? `${requestName} failed: invalid response`,
        response.status,
      );
    }
    payload = parsedPayload as StandardResponse<T> | StandardResponse<StandardResponse<T>>;
  } catch {
    const status = response.status;
    const message = status === 404
      ? NOT_FOUND_MESSAGE
      : failureMessage
        ?? (isWarningStatus(status) ? getWarningFallbackMessage(status) : `${requestName} failed: ${status} ${response.statusText}`);
    if (isWarningStatus(status) && !suppressErrorModal) {
      showStandardResponseError({ code: null, message, status });
    }
    throw new HttpError(message, status);
  }

  const status = payload.statusCode ?? response.status;
  if (isWarningStatus(status)) {
    const errorDetails = getErrorDetails(payload);
    const message = status === 404
      ? NOT_FOUND_MESSAGE
      : getSafeErrorMessage(errorDetails.code, errorDetails.message)
        ?? failureMessage
        ?? getWarningFallbackMessage(status);
    if (!suppressErrorModal) {
      showStandardResponseError({
        code: isSafeErrorCode(errorDetails.code) ? errorDetails.code : null,
        message,
        status,
      });
    }
    throw new HttpError(message, status);
  }

  if (!response.ok) {
    const errorDetails = getErrorDetails(payload);
    throw new HttpError(
      getSafeErrorMessage(errorDetails.code, errorDetails.message)
        ?? failureMessage
        ?? `${requestName} failed: ${response.status} ${response.statusText}`,
      response.status,
    );
  }

  if (!payload.ok) {
    const errorDetails = getErrorDetails(payload);
    throw new HttpError(
      getSafeErrorMessage(errorDetails.code, errorDetails.message)
        ?? failureMessage
        ?? `${requestName} failed: invalid response`,
      status,
    );
  }

  const data = unwrapStandardResponse(payload);
  if (!allowEmptyData && (data === null || data === undefined)) {
    throw new HttpError(failureMessage ?? `${requestName} failed: invalid response`, status);
  }

  if (showSuccess && response.status === 200) {
    showStandardResponseSuccess();
  }

  return data as T;
}

function unwrapStandardResponse<T>(payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>): T | null {
  const nested = payload.data as T | StandardResponse<T>;
  return isStandardResponse(nested) ? (nested.ok ? nested.data : null) : nested;
}

function isWarningStatus(status: number): status is StandardResponseError["status"] {
  return status === 400 || status === 403 || status === 404 || status === 429 || status === 500;
}

function getErrorDetails(payload: unknown): { code: string | null; message: string | null } {
  const response = toRecord(payload);
  const data = isStandardResponse(response.data) ? toRecord(response.data.data) : toRecord(response.data);
  const code = getText(response.error) ?? getText(data.error);
  const message = getText(response.message) ?? getText(data.message);
  return { code, message };
}

function toRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function getText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function getSafeErrorMessage(code: string | null, message: string | null): string | null {
  if (!isSafeErrorCode(code) || !message || containsSensitiveInformation(message)) {
    return null;
  }
  return message;
}

function isSafeErrorCode(code: string | null): code is string {
  return Boolean(
    code
      && code !== "SERVER_ERROR"
      && /^[A-Z]+(?:[-_][A-Z0-9]+)*$/.test(code),
  );
}

function containsSensitiveInformation(message: string): boolean {
  return /arn:aws|aws[_ -]?(access|secret|session)|account(?:id)?|authorization|credential|dynamodb|iam|password|token|email|phone|address/i.test(message)
    || /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(message)
    || /(?:\+82|0)1[016789][ -]?\d{3,4}[ -]?\d{4}/.test(message)
    || /\b\d{12}\b/.test(message);
}

function getWarningFallbackMessage(status: StandardResponseError["status"]): string {
  switch (status) {
    case 400:
      return "입력 정보를 다시 확인해 주세요.";
    case 403:
      return "이 기능을 사용할 권한이 없습니다.";
    case 404:
      return NOT_FOUND_MESSAGE;
    case 429:
      return "잠시 후 다시 시도해 주세요.";
    case 500:
      return "서버에서 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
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
