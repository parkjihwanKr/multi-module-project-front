// src/features/devPanel/hooks/usePresignUpload.ts
import {useCallback} from "react";
import {apiPostPresignBatch, putToS3} from "../api/files/uploads.ts";
import type {FileMetaInput} from "../api/products/types/common.ts";

type PresignItem = { key: string; url: string; headers?: Record<string, string> };
type PresignBatchResp = { ok: boolean; presigned: PresignItem[]; nickname?: string; sub?: string };

type UploadKind = "role-doc" | "product-image" | "product-cert";

export function usePresignUpload() {
  const presignAndUpload = useCallback(
      async (
          files: File[],
          type: UploadKind,
          opts?: { productName?: string }
      ): Promise<FileMetaInput[]> => {
        if (files.length === 0) return [];

        const metas = files.map((f) => ({
          filename: f.name,
          size: f.size,
          mimeType: f.type || "application/octet-stream",
          type,                           // role-doc | product-image | product-cert
          productName: opts?.productName,
        }));

        const pre = await apiPostPresignBatch(metas);
        if (!pre.ok || !(pre.data as any)?.ok) {
          throw new Error(
              `Presign 실패: ${pre.status} ${pre.statusText} - ${JSON.stringify(pre.data)}`
          );
        }

        const list = (pre.data as PresignBatchResp).presigned;
        if (!Array.isArray(list) || list.length !== files.length) {
          throw new Error("Presign 응답 개수가 요청 파일 수와 일치하지 않습니다.");
        }

        const result: FileMetaInput[] = [];
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const p = list[i];
          await putToS3(p.url, f, p.headers);

          result.push({
            key: p.key,
            contentType: f.type || "application/octet-stream",
            size: f.size,
          });
        }
        return result;
      },
      []
  );

  return { presignAndUpload };
}
