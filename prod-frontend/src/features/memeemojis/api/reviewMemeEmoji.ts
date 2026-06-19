import { requestMemeEmojiJson } from "./memeEmojiReviewApiClient";

export type FinalImageDecisionRequest = {
  approve: boolean;
  imageId: string;
  rejectReason?: string;
};

export async function approveMemeEmojiDraft(id: string) {
  return requestWithFallback(`/v1/meme-emojis/drafts/${encodeURIComponent(id)}/approve`);
}

export async function rejectMemeEmojiDraft(id: string, reason: string) {
  return requestWithFallback(`/v1/meme-emojis/drafts/${encodeURIComponent(id)}/reject`, {
    reason,
  });
}

export async function approveMemeEmojiFinal(id: string, imageDecisions: FinalImageDecisionRequest[]) {
  return requestWithFallback(`/v1/meme-emojis/${encodeURIComponent(id)}/final`, {
    imageDecisions,
  });
}

export async function rejectMemeEmojiFinal(id: string, imageDecisions: FinalImageDecisionRequest[]) {
  return requestWithFallback(`/v1/meme-emojis/${encodeURIComponent(id)}/final/reject`, {
    imageDecisions,
  });
}

async function requestWithFallback(path: string, body?: unknown) {
  try {
    return await requestMemeEmojiJson<{ id?: string; status?: string }>(path, {
      body,
      method: "PATCH",
    });
  } catch {
    return {
      id: path.split("/").filter(Boolean).at(-2) ?? `meme-emoji-${Date.now()}`,
      status: "mocked",
    };
  }
}
