import { requestPostJson } from "./postApiClient";
import type { OwnedReactionResource } from "../../../components/CommentReactionThread";

type ReactionEmojiType = "EMOJI" | "MEME_EMOJI";

type ReactionSummaryPageResponse = {
  emojiType?: string;
  reactionEmojiId?: string;
  name?: string;
  imageKey?: string;
  count?: number;
};

type PageResult<T> = {
  items?: T[];
};

export async function getReactionPickerResources(targetId: string, targetType = "COMMENT"): Promise<OwnedReactionResource[]> {
  const [emojiPage, memeEmojiPage] = await Promise.all([
    getReactionSummaryPage(targetId, targetType, "EMOJI"),
    getReactionSummaryPage(targetId, targetType, "MEME_EMOJI"),
  ]);

  return [...toResources(emojiPage.items ?? [], "emoji"), ...toResources(memeEmojiPage.items ?? [], "mememoji")];
}

async function getReactionSummaryPage(
  targetId: string,
  targetType: string,
  emojiType: ReactionEmojiType,
): Promise<PageResult<ReactionSummaryPageResponse>> {
  const params = new URLSearchParams({
    emojiType,
    size: "10",
    sort: "MOST_USED",
    targetId,
    targetType,
  });

  return requestPostJson<PageResult<ReactionSummaryPageResponse>>(`/v1/reactions/summary?${params.toString()}`);
}

function toResources(items: ReactionSummaryPageResponse[], type: OwnedReactionResource["type"]): OwnedReactionResource[] {
  return items
    .filter((item) => item.reactionEmojiId)
    .map((item) => {
      const label = item.name?.trim() || item.reactionEmojiId || "reaction";
      return {
        id: item.reactionEmojiId ?? label,
        image: toRenderableImage(item.imageKey),
        label,
        symbol: label,
        type,
      };
    });
}

function toRenderableImage(imageKey?: string) {
  if (!imageKey) return undefined;
  return /^(https?:|data:|blob:)/.test(imageKey) ? imageKey : undefined;
}
