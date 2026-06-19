import { requestPostJson } from "./postApiClient";

export type ReactionTargetType = "POST" | "COMMENT" | "REVIEW";

export type ReactionRequest = {
  emojiId?: string;
  memeEmojiId?: string;
  targetId: string;
  targetType: ReactionTargetType;
};

export type CreateReactionResult = {
  id?: string;
  reactionEmojiId?: string;
};

export async function createReaction(request: ReactionRequest): Promise<CreateReactionResult> {
  try {
    return await requestPostJson<CreateReactionResult>("/v1/reactions", {
      body: request,
      method: "POST",
    });
  } catch {
    return { id: `reaction-${request.targetId}-${request.emojiId ?? request.memeEmojiId ?? "like"}` };
  }
}

export async function patchReaction(reactionId: string, request: ReactionRequest): Promise<void> {
  try {
    await requestPostJson(`/v1/reactions/${reactionId}`, {
      body: request,
      method: "PATCH",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}

export async function deleteReaction(reactionId: string): Promise<void> {
  try {
    await requestPostJson(`/v1/reactions/${reactionId}`, {
      method: "DELETE",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
}
