// src/features/devPanel/api/uploads.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";

export type RoleDocPresignRespItem = {
  key: string;
  url: string;
  headers?: Record<string, string>;
};

export type UploadType = "role-doc" | "product-image" | "product-cert";

export type PresignInputItem = {
  filename: string;
  size: number;
  mimeType: string;
  type: UploadType;
  productName?: string;
};

export async function apiPostPresignBatch(input: PresignInputItem[]) {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.presign}`;
  return callJSON<{ ok: boolean; presigned: RoleDocPresignRespItem[] }>(url, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: { files: input },
  });
}

export async function putToS3(url: string, file: File, extraHeaders?: Record<string, string>) {
  const headers = new Headers();
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) headers.set(k.toLowerCase(), v);
  }
  if (!headers.has("content-type") && file.type) headers.set("content-type", file.type);

  const res
      = await fetch(url, { method: "PUT", credentials: "omit", headers, body: file });
  if (!res.ok) throw new Error(`S3 upload failed: ${res.status} ${res.statusText}`);
}

export async function deleteToS3(key: string) {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.productImages}`;

  return callJSON(url, {
    method: METHOD.delete,
    credentials: "omit",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: { key },
  });
}
