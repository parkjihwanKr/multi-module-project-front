import {
  type PresignUploadItem,
  presignUploads,
  uploadPresignedFile,
} from "../../files/api/presignUploads";

export type UploadedProductDraftFiles = {
  certificateKeys: string[];
  imageKeys: string[];
};

export async function uploadProductDraftFiles(
  accessToken: string,
  productId: string,
  productName: string,
  imageFiles: File[],
  certificateFiles: File[],
): Promise<UploadedProductDraftFiles> {
  const files = [
    ...imageFiles.map((file) => ({ file, type: "product-image" as const })),
    ...certificateFiles.map((file) => ({ file, type: "product-cert" as const })),
  ];

  if (!files.length) {
    return { imageKeys: [], certificateKeys: [] };
  }

  const presignedItems = await presignUploads(accessToken, {
    files: files.map(({ file, type }) => ({
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      productName,
      productId,
      size: file.size,
      type,
    })),
  });

  if (presignedItems.length !== files.length) {
    throw new Error("Presign upload failed: file count mismatch");
  }

  await uploadFilesToS3(files.map(({ file }) => file), presignedItems);

  return {
    imageKeys: presignedItems.slice(0, imageFiles.length).map(({ key }) => key),
    certificateKeys: presignedItems.slice(imageFiles.length).map(({ key }) => key),
  };
}

function uploadFilesToS3(files: File[], presignedItems: PresignUploadItem[]): Promise<void[]> {
  return Promise.all(files.map((file, index) => uploadPresignedFile(file, presignedItems[index])));
}
