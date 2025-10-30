import {useCallback} from "react";
import type {FileMetaInput} from "../api/client";
import {
  apiGetProductCertPresignBatch,
  apiGetProductImagePresignBatch,
  putToS3,
} from "../api/client";

// 업로드 종류 (상품용 만 다룸)
export type ProductUploadKind = "product-image" | "product-cert";

export type PresignReqItemLite = {
  filename: string;
  size: number;
  mimeType: string;
};

export type PresignAndUploadParams = {
  productId: string | number;        // 라우팅 식별자 (API path)
  productName: string;               // S3 Key 구성용 (노출 가능 명)
  files: File[];                     // 사용자가 올린 파일들
  kind: ProductUploadKind;           // 이미지/증명서 구분
  onProgress?: (uploaded: number, total: number) => void; // 진행률 콜백 (옵션)
};

export type PresignAndUploadResult = {
  metas: FileMetaInput[];            // 서버에 전달할 메타들 (key/contentType/size)
};

/**
 * 상품 이미지/증명서 업로드 훅
 * - presign(일괄) → S3 PUT(순차) → FileMetaInput[] 반환
 * - S3 Key는 서버가 presign 시 생성 (users/{닉}/product/{productName}/...)
 */
export function usePresignUpload() {
  const presignAndUpload = useCallback(
      async (params: PresignAndUploadParams): Promise<PresignAndUploadResult> => {
        const { productId, productName, files, kind, onProgress } = params;

        const selected = (files ?? []).filter((f) => f && f.size > 0);
        if (selected.length === 0) return { metas: [] };

        // 1) File[] → presign 요청 아이템으로 변환
        const items: PresignReqItemLite[] = selected.map((f) => ({
          filename: f.name,
          size: f.size,
          mimeType: f.type || "application/octet-stream",
        }));

        // 2) presign 요청 (kind에 따라 엔드포인트 분기)
        const pre =
            kind === "product-image"
                ? await apiGetProductImagePresignBatch(productName, items)
                : await apiGetProductCertPresignBatch(productName, items);

        if (!pre.ok || !pre.data?.ok) {
          const status = pre.status;
          const statusText = pre.statusText;
          const body = pre.data;
          throw new Error(
              `Presign 실패: ${status} ${statusText}${body ? ` - ${JSON.stringify(body)}` : ""}`
          );
        }

        const presigned = pre.data.presigned;
        if (!Array.isArray(presigned) || presigned.length !== selected.length) {
          throw new Error("Presign 응답 개수가 요청 파일 수와 불일치합니다.");
        }

        // 3) S3 PUT 업로드 (순차 업로드; 병렬 업로드 원하면 Promise.all로 변경)
        const metas: FileMetaInput[] = [];
        for (let i = 0; i < selected.length; i++) {
          await putToS3(presigned[i].url, selected[i], presigned[i].headers);
          metas.push({
            key: presigned[i].key,
            contentType: selected[i].type || "application/octet-stream",
            size: selected[i].size,
          });
          onProgress?.(i + 1, selected.length);
        }

        return { metas };
      },
      []
  );

  return { presignAndUpload };
}