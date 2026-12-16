import { requestMemeEmojiJson } from "./memeEmojiReviewApiClient";

export type FinalImageDecisionRequest = {
  approve: boolean;
  imageId: string;
  rejectReason?: string;
};

export type RequesterFinalApprovalRequest = {
  name: string;
  description: string;
  price: string;
  saleStartAt: string;
  saleEndAt: string;
  tags: string[];
  imageDecisions: FinalImageDecisionRequest[];
};

export type SubmitMemeEmojiFinalImageRequest = {
  fileKey: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  isPrimary: boolean;
};

export async function submitMemeEmojiFinal(
  id: string,
  imageOneDtoList: SubmitMemeEmojiFinalImageRequest[],
  accessToken: string,
) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/${encodeURIComponent(id)}/finals`,
    { accessToken, body: { imageOneDtoList }, method: "PATCH" },
  );
}

export async function approveMemeEmojiDraft(id: string, accessToken: string) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/drafts/${encodeURIComponent(id)}/approve`,
    { accessToken, method: "PATCH" },
  );
}

export async function rejectMemeEmojiDraft(id: string, reason: string, accessToken: string) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/drafts/${encodeURIComponent(id)}/reject`,
    { accessToken, body: { reason: "OTHER", reasonDetails: reason }, method: "PATCH" },
  );
}

export async function approveMemeEmojiFinal(
  id: string,
  imageDecisions: FinalImageDecisionRequest[],
  accessToken: string,
) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/${encodeURIComponent(id)}/final`,
    { accessToken, body: { imageDecisions }, method: "PATCH" },
  );
}

export async function approveMemeEmojiFinalByRequester(
  id: string,
  body: RequesterFinalApprovalRequest,
  accessToken: string,
) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/${encodeURIComponent(id)}/approval-requests`,
    { accessToken, body, method: "PATCH" },
  );
}

export async function rejectMemeEmojiFinal(
  id: string,
  imageDecisions: FinalImageDecisionRequest[],
  accessToken: string,
) {
  return requestMemeEmojiJson<{ id?: string; status?: string }>(
    `/v1/meme-emojis/${encodeURIComponent(id)}/final/reject`,
    { accessToken, body: { imageDecisions }, method: "PATCH" },
  );
}
