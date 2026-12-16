import { presignUploads, uploadPresignedFile } from "./presignUploads";

export async function uploadEmojiArchive(
  accessToken: string,
  workflowType: "EMOJI_DRAFT_CREATE" | "SUBMIT_MEME_EMOJI_PACK",
  workflow: Record<string, unknown>,
  coverImage: File,
  archive: File,
): Promise<void> {
  if (!/\.zip$/i.test(archive.name)) throw new Error("이모지 이미지 10장이 담긴 ZIP 파일을 선택해 주세요.");

  const coverImageClientFileId = crypto.randomUUID();
  const archiveClientFileId = crypto.randomUUID();
  const isMeme = workflowType === "SUBMIT_MEME_EMOJI_PACK";
  const uploads = await presignUploads(accessToken, {
    workflowType,
    workflowPayload: JSON.stringify({ ...workflow, coverImageClientFileId, archiveClientFileId }),
    files: [
      {
        clientFileId: coverImageClientFileId,
        filename: coverImage.name,
        mimeType: coverImage.type || "application/octet-stream",
        size: coverImage.size,
        type: isMeme ? "meme-emoji-image" : "emoji-draft-image",
        memeEmojiId: isMeme ? String(workflow.memeEmojiId) : undefined,
      },
      {
        clientFileId: archiveClientFileId,
        filename: archive.name,
        mimeType: "application/zip",
        size: archive.size,
        type: "emoji-image-archive",
      },
    ],
  });
  if (uploads.length !== 2) throw new Error("대표 이미지와 ZIP 업로드 URL을 생성하지 못했습니다.");

  await Promise.all([
    uploadPresignedFile(coverImage, uploads[0]),
    uploadPresignedFile(archive, uploads[1]),
  ]);
}
