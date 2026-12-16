// src/features/devPanel/hooks/usePresignUpload.ts
import {useCallback} from "react";
import {apiPostPresignBatch, putToS3, UploadType} from "../api/files/uploads.ts";
import type {FileMetaInput} from "../api/products/types/common.ts";

type PresignItem = {
  key: string;
  url: string;
  headers?: Record<string, string>;
};

// 서버 StandardResponse body 구조에 맞춘 타입
type PresignPayload = {
  statusCode: number;
  ok: boolean;
  data: PresignItem[];
};

export function usePresignUpload() {
  const presignAndUpload = useCallback(
      async (
          files: File[],
          type: UploadType,
          opts?: { productName?: string }
      ): Promise<FileMetaInput[]> => {
        if (files.length === 0) return [];

        const productName = opts?.productName?.trim();
        const requiresProductName = type === "product-image" || type === "product-cert";

        if (requiresProductName && !productName) {
          throw new Error("productName is required for product-image and product-cert uploads.");
        }

        const metas = files.map((f) => ({
          filename: f.name,
          size: f.size,
          mimeType: f.type || "application/octet-stream",
          type, // role-doc | product-image | product-cert
          ...(productName ? {productName} : {}),
        }));

        const pre = await apiPostPresignBatch(metas);

        const payload = pre.data as PresignPayload | null;

        // HTTP 레벨 실패 or 서버 payload ok=false
        if (!pre.ok || !payload?.ok) {
          throw new Error(
              `Presign 실패: ${pre.status} ${pre.statusText} - ${JSON.stringify(pre.data)}`
          );
        }

        const list = payload.data;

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
