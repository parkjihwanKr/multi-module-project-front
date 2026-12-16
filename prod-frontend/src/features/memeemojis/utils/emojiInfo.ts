import { toPublicProductImageUrl } from "../../products/utils/productImage";
import type { EmojiItem } from "../types";

export function getEmojiInfoImages(emoji: EmojiItem) {
  const coverImageKey = emoji.coverImageKey ?? emoji.imageKeys[0];
  return {
    coverImageKey,
    coverImageUrl: getEmojiInfoImageUrl(coverImageKey),
    additionalImageKeys: [...new Set(emoji.imageKeys.filter((imageKey) => imageKey !== coverImageKey))],
  };
}

export function getEmojiInfoImageUrl(imageKey: string | undefined) {
  return toPublicProductImageUrl(imageKey);
}
