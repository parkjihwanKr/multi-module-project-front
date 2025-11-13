// src/features/devPanel/api/users/service.ts
import {DEFAULT_MIME, MAX_ROLE_DOCS} from "@/features/devPanel/api/users/types/constants";
import type {RequestPatchMyRoleWithFilesReq} from "@/features/devPanel/api/users/types/req";
import {apiPatchMyRole} from "./users.ts";
import type {PresignInputItem} from "../files/uploads"; // 동일 타입 import
import {apiPostPresignBatch, putToS3} from "../files/uploads"; // presign/S3 유틸

export async function apiRequestPatchMyRole(input: RequestPatchMyRoleWithFilesReq) {
  const selected = (input.files ?? []).filter(f => f && f.size > 0).slice(0, MAX_ROLE_DOCS);
  if (selected.length < 1) {
    return {
      ok: false,
      status: 400,
      statusText: "Bad Request",
      data: { ok: false, error: "VALIDATION-ERROR", message: "파일은 최소 1개 필요합니다." },
    };
  }

  // 1) presign
  const metas: PresignInputItem[] = selected.map(f => ({
    filename: f.name,
    mimeType: f.type || DEFAULT_MIME,
    size: f.size,
    type: "role-doc" as const,
  }));
  const pre = await apiPostPresignBatch(metas);
  if (!pre.ok || !pre.data?.ok) {
    return { ok: false, status: pre.status, statusText: pre.statusText, data: pre.data };
  }

  const list = pre.data!.presigned;
  if (!Array.isArray(list) || list.length !== selected.length) {
    return {
      ok: false,
      status: 500,
      statusText: "Server Error",
      data: { ok: false, error: "SERVER-ERROR", message: "presign 개수 불일치" },
    };
  }

  // 2) 업로드
  const uploadedKeys: string[] = [];
  for (let i = 0; i < selected.length; i++) {
    await putToS3(list[i].url, selected[i], list[i].headers);
    uploadedKeys.push(list[i].key);
  }

  // 3) 메타 구성 → 4) 최종 PATCH
  return apiPatchMyRole({
    role: input.role,
    message: input.message,
    fileMetas: selected.map((f, i) => ({
      key: uploadedKeys[i],
      contentType: f.type || DEFAULT_MIME,
      size: f.size,
    })),
  });
}
