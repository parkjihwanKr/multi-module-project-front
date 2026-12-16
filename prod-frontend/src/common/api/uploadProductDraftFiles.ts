import { presignUploads, uploadPresignedFile } from "../../features/files/api/presignUploads";
import { uploadEmojiArchive } from "../../features/files/api/uploadEmojiArchive";

import type { CreateProductDraftRequest } from "./createProductDraft";
import { PRODUCT_IMAGE_SIZES } from "../constants/productImageSizes";
import { resizeSquareImages } from "../utils/resizeSquareImages";
import { validateDraftContent } from "../../utils/contentTextPolicy";

export type ProductDraftImageUploadType = "product-image" | "emoji-draft-image";

export type CreateEmojiDraftWorkflow = {
  description: string;
  isDerivative: boolean;
  name: string;
  price: string;
  saleEndAt: string;
  saleStartAt: string;
  searchable: boolean;
  tags: string[];
};

export async function uploadProductDraftFiles(
  accessToken: string,
  workflow: CreateProductDraftRequest,
  imageFiles: File[],
  thumbnailImageFiles: File[],
  certificateFiles: File[],
  imageUploadType: ProductDraftImageUploadType = "product-image",
  coverUploadType: ProductDraftImageUploadType = "product-image",
): Promise<void> {
  const contentError = validateDraftContent(workflow.name ?? "", workflow.description ?? "", "상품명");
  if (contentError) throw new Error(contentError);

  if (imageFiles.length === 0) throw new Error("상품 이미지는 필수입니다.");
  const normalizedImages = await resizeSquareImages(
    imageFiles, imageFiles.map(() => PRODUCT_IMAGE_SIZES.detail),
  );
  const thumbnailSources = thumbnailImageFiles.length ? thumbnailImageFiles : [imageFiles[0]];
  const normalizedThumbnails = await resizeSquareImages(
    thumbnailSources, thumbnailSources.map(() => PRODUCT_IMAGE_SIZES.thumbnail),
  );
  const files = [
    ...normalizedImages.map((file) => ({ clientFileId: crypto.randomUUID(), file, type: imageUploadType })),
    ...normalizedThumbnails.map((file) => ({ clientFileId: crypto.randomUUID(), file, type: coverUploadType })),
    ...certificateFiles.map((file) => ({ clientFileId: crypto.randomUUID(), file, type: "product-cert" as const })),
  ];

  if (imageFiles.length === 0) {
    throw new Error("상품 이미지는 필수입니다.");
  }

  const imageClientFileIds = files.slice(0, normalizedImages.length + normalizedThumbnails.length)
    .map(({ clientFileId }) => clientFileId);
  const thumbnailClientFileId = files[imageFiles.length]?.clientFileId ?? files[0].clientFileId;
  const presignedItems = await presignUploads(accessToken, {
    workflowType: "PRODUCT_DRAFT_CREATE",
    workflowPayload: JSON.stringify({
      ...workflow,
      tags: workflow.productTags,
      imageClientFileIds,
      certificateClientFileIds: files.slice(imageClientFileIds.length).map(({ clientFileId }) => clientFileId),
      coverImageClientFileId: files[0].clientFileId,
      thumbnailClientFileId,
    }),
    files: files.map(({ clientFileId, file, type }) => ({
      clientFileId,
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      productName: workflow.name,
      productId: workflow.productId,
      size: file.size,
      type,
    })),
  });

  if (presignedItems.length !== files.length) {
    throw new Error("Presign upload failed: file count mismatch");
  }

  await uploadFilesToS3(files.map(({ file }) => file), presignedItems);
}

/**
 * Presign 단계에서 이모지 생성 workflow를 함께 저장한다.
 * S3 업로드 후에는 file outbox consumer가 이모지 생성을 비동기로 처리한다.
 */
export async function uploadEmojiDraftFiles(
  accessToken: string,
  workflow: CreateEmojiDraftWorkflow,
  coverImageFile: File,
  archiveFile: File,
): Promise<void> {
  const contentError = validateDraftContent(workflow.name, workflow.description, "이모지명");
  if (contentError) throw new Error(contentError);

  await uploadEmojiArchive(accessToken, "EMOJI_DRAFT_CREATE", workflow, coverImageFile, archiveFile);
}

function uploadFilesToS3(
  files: File[],
  presignedItems: Awaited<ReturnType<typeof presignUploads>>,
): Promise<void[]> {
  return Promise.all(files.map((file, index) => uploadPresignedFile(file, presignedItems[index])));
}

