import type { MemeEmojiRequestPayload } from "../types";

export async function requestMemeEmoji(payload: MemeEmojiRequestPayload) {
  await new Promise((resolve) => window.setTimeout(resolve, 180));

  return {
    id: `meme-emoji-request-${Date.now()}`,
    status: "requested" as const,
    ...payload,
  };
}
