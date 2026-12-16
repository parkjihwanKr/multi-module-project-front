import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type CreateMemeEmojiDraftPayload = {
  emojiPackId: string;
  memeId: string;
  description: string;
};

export type CreateMemeEmojiDraftResponse = {
  id: string;
  emojiPackId: string;
  memeId: string;
  status: string;
};

export async function createMemeEmojiDraft(
  payload: CreateMemeEmojiDraftPayload,
) {
  const response = await fetch(new URL("/v1/meme-emojis/drafts", API_GATEWAY), {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return readStandardResponse<CreateMemeEmojiDraftResponse>(response, "Create meme emoji draft");
}
