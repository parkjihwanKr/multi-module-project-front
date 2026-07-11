import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";

const UPLOADS_PRESIGN_URL = `${API_GATEWAY}/v1/uploads/presign`;
const REGISTER_UPLOADED_FILES_URL = `${API_GATEWAY}/v1/uploads/`;

export type PresignUploadFileType =
    | "role-doc"
    | "product-image"
    | "product-cert"
    | "post-asset"
    | "profile-image"
    | "emoji-draft-image"
    | "emoji-image"
    | "emoji-public-image"
    | "meme-emoji-image";

export type PresignUploadFileRequest = {
  filename: string;
  mimeType: string;
  size: number;
  type: PresignUploadFileType;
  productName?: string;
};

export type PresignUploadsRequest = {
  files: PresignUploadFileRequest[];
};

export type PresignUploadItem = {
  url: string;
  key: string;
  headers?: Record<string, string>;
};

export type PresignUploadsResponse =
    | PresignUploadItem
    | {
  items: PresignUploadItem[];
};

export type RegisterUploadedFileRequest = {
  pubId: string;
  key: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  type: PresignUploadFileType;
  productName?: string;
};

export type RegisterUploadedFilesRequest = {
  files: RegisterUploadedFileRequest[];
};

export type RegisterUploadedFilesResponse = {
  fileIds: string[];
};

export async function presignUploads(
    accessToken: string,
    request: PresignUploadsRequest,
): Promise<PresignUploadItem[]> {
  const response = await fetch(UPLOADS_PRESIGN_URL, {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new HttpError(
        `Presign upload failed: ${response.status} ${response.statusText}`,
        response.status,
    );
  }

  const payload = (await response.json()) as StandardResponse<PresignUploadsResponse>;
  const data = unwrapStandardResponse(payload);
  const items = normalizePresignItems(data);

  if (!items.length) {
    throw new Error("Presign upload failed: invalid response");
  }

  return items;
}

export async function uploadPresignedFile(
    file: File,
    presigned: PresignUploadItem,
): Promise<void> {
  const headers = toUploadHeaders(presigned.headers);

  if (!headers.has("content-type")) {
    headers.set("content-type", file.type || "application/octet-stream");
  }

  const response = await fetch(presigned.url, {
    method: "PUT",
    headers,
    body: file,
  });

  if (!response.ok) {
    throw new HttpError(
        `S3 upload failed: ${response.status} ${response.statusText}`,
        response.status,
    );
  }
}

export async function registerUploadedFiles(
    accessToken: string,
    request: RegisterUploadedFilesRequest,
): Promise<RegisterUploadedFilesResponse> {
  const response = await fetch(REGISTER_UPLOADED_FILES_URL, {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new HttpError(
        `Register uploaded files failed: ${response.status} ${response.statusText}`,
        response.status,
    );
  }

  const payload = (await response.json()) as StandardResponse<RegisterUploadedFilesResponse>;
  const data = unwrapStandardResponse(payload);

  if (!data) {
    throw new Error("Register uploaded files failed: invalid response");
  }

  return data;
}

function normalizePresignItems(data: PresignUploadsResponse | null): PresignUploadItem[] {
  if (!data) return [];
  if ("items" in data) return data.items.filter(isPresignUploadItem);
  return isPresignUploadItem(data) ? [data] : [];
}

function isPresignUploadItem(value: unknown): value is PresignUploadItem {
  return Boolean(
      value &&
      typeof value === "object" &&
      typeof (value as PresignUploadItem).url === "string" &&
      typeof (value as PresignUploadItem).key === "string",
  );
}

function toUploadHeaders(headers?: Record<string, string>): Headers {
  const uploadHeaders = new Headers();

  for (const [key, value] of Object.entries(headers ?? {})) {
    if (isBrowserManagedHeader(key)) continue;
    uploadHeaders.set(key, value);
  }

  return uploadHeaders;
}

function isBrowserManagedHeader(key: string): boolean {
  return ["host", "content-length"].includes(key.toLowerCase());
}

function unwrapStandardResponse<T>(
    payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>,
): T | null {
  if (!payload.ok || !payload.data) return null;

  const nested = payload.data as T | StandardResponse<T>;
  return isStandardResponse(nested) ? (nested.ok ? nested.data : null) : nested;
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
