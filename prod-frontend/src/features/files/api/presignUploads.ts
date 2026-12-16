import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

const UPLOADS_PRESIGN_URL = `${API_GATEWAY}/v1/uploads/presign`;
const REGISTER_UPLOADED_FILES_URL = `${API_GATEWAY}/v1/uploads/`;

export type PresignUploadFileType =
    | "role-doc"
    | "product-image"
    | "product-cert"
    | "post-asset"
    | "profile-image"
    | "emoji-draft-image"
    | "emoji-image-archive"
    | "emoji-public-image"
    | "meme-emoji-image"
    | "promotion-image";

const BYTES_PER_MIB = 1024 * 1024;
const MAX_UPLOAD_SIZE_MIB: Record<PresignUploadFileType, number> = {
  "role-doc": 10,
  "product-image": 5,
  "product-cert": 10,
  "post-asset": 10,
  "profile-image": 5,
  "emoji-draft-image": 5,
  "emoji-image-archive": 10,
  "emoji-public-image": 5,
  "meme-emoji-image": 10,
  "promotion-image": 5,
};

export type PresignUploadFileRequest = {
  clientFileId: string;
  filename: string;
  mimeType: string;
  size: number;
  type: PresignUploadFileType;
  productName?: string;
  productId?: string;
  memeEmojiId?: string;
};

export type PresignUploadsRequest = {
  files: PresignUploadFileRequest[];
  workflowType: string;
  workflowPayload: string;
};

export type PresignUploadItem = {
  url: string;
  key: string;
  headers?: Record<string, string>;
};

export type PresignUploadsResponse = unknown;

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
    _accessToken: string,
    request: PresignUploadsRequest,
): Promise<PresignUploadItem[]> {
  for (const { filename, size, type } of request.files) {
    const maxSizeMiB = MAX_UPLOAD_SIZE_MIB[type];
    if (!Number.isSafeInteger(size) || size < 1) {
      throw new Error(`${filename}: 비어 있거나 크기가 올바르지 않은 파일입니다.`);
    }
    if (size > maxSizeMiB * BYTES_PER_MIB) {
      throw new Error(`${filename}: 파일은 최대 ${maxSizeMiB} MiB까지 업로드할 수 있습니다.`);
    }
  }

  const response = await fetch(UPLOADS_PRESIGN_URL, {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await readStandardResponse<PresignUploadsResponse>(response, "Presign upload");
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
    _accessToken: string,
    request: RegisterUploadedFilesRequest,
): Promise<RegisterUploadedFilesResponse> {
  const response = await fetch(REGISTER_UPLOADED_FILES_URL, {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  const data = await readStandardResponse<RegisterUploadedFilesResponse>(response, "Register uploaded files");

  if (!data) {
    throw new Error("Register uploaded files failed: invalid response");
  }

  return data;
}

function normalizePresignItems(data: PresignUploadsResponse | null): PresignUploadItem[] {
  const entries = getPresignEntries(data);
  return entries.map(toPresignUploadItem).filter((item): item is PresignUploadItem => item !== null);
}

function getPresignEntries(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const record = data as Record<string, unknown>;
  for (const field of ["items", "uploads", "presignedUploads", "presignedFiles"]) {
    if (Array.isArray(record[field])) return record[field];
  }

  return [data];
}

function toPresignUploadItem(value: unknown): PresignUploadItem | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const url = firstText(record.url, record.uploadUrl, record.presignedUrl, record.presignedPutUrl);
  const key = firstText(record.key, record.fileKey, record.s3Key);
  if (!url || !key) return null;

  const headers = toHeaderRecord(record.headers ?? record.uploadHeaders);
  return { url, key, ...(headers ? { headers } : {}) };
}

function firstText(...values: unknown[]): string | null {
  return values.find((value): value is string => typeof value === "string" && value.length > 0) ?? null;
}

function toHeaderRecord(value: unknown): Record<string, string> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;

  return Object.fromEntries(
      Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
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
