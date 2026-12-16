import type { OwnedReactionResource } from "../../../components/comment-thread/types";
import { requestPostJson } from "../../posts/api/postApiClient";
import { toPublicProductImageUrl } from "../utils/productImage";

const targetType = "CATALOG_COMMENT";

type EmojiType = "EMOJI" | "MEME_EMOJI";

export type CatalogReactionResource = OwnedReactionResource & { entitlementId: string };

export type CatalogReactionSummary = {
  emojiType: EmojiType;
  reactionEmojiId: string;
  name: string | null;
  imageKey: string | null;
  count: number;
  myReactionId?: string | null;
};

type Entitlement = {
  id: string;
  itemId: string;
  itemType: EmojiType;
  status: string;
  name: string | null;
  primaryImageKey: string | null;
  emojiItemCoverImageKey: string | null;
  reactionImages?: { id: string; imageKey: string | null }[];
};

type Page<T> = { items: T[]; nextCursor: string | null; hasMore: boolean };

async function readAll<T>(path: string, params: URLSearchParams, suppressErrorModal = false): Promise<T[]> {
  const items: T[] = [];
  for (;;) {
    const page = await requestPostJson<Page<T>>(path + "?" + params, { suppressErrorModal });
    items.push(...page.items);
    if (!page.hasMore || !page.nextCursor) return items;
    params.set("cursor", page.nextCursor);
  }
}

export async function getOwnedCatalogReactionResources(): Promise<CatalogReactionResource[]> {
  const items = await readAll<Entitlement>(
    "/v1/my-emoji-items", new URLSearchParams({ type: "EMOJI_ITEM", size: "50" }), true,
  );
  const resources = new Map<string, CatalogReactionResource>();

  for (const item of items) {
    if (item.status !== "OWNED" || !item.id || !item.itemId) continue;
    const label = item.name?.trim() || (item.itemType === "EMOJI" ? "이모지" : "밈모지");
    const images = item.itemType === "EMOJI" ? (item.reactionImages ?? []) : [{
      id: item.itemId,
      imageKey: item.primaryImageKey ?? item.emojiItemCoverImageKey,
    }];
    for (const [index, image] of images.entries()) {
      if (!image.id) continue;
      const imageLabel = images.length > 1 ? label + " (" + (index + 1) + ")" : label;
      resources.set(reactionKey(item.itemType, image.id), {
        id: image.id,
        entitlementId: item.id,
        image: toPublicProductImageUrl(image.imageKey),
        label: imageLabel,
        symbol: imageLabel,
        type: item.itemType === "EMOJI" ? "emoji" : "mememoji",
      });
    }
  }
  return [...resources.values()];
}

export async function getCatalogReactionSummary(targetId: string, authenticated: boolean) {
  const path = authenticated ? "/v1/reactions/summary/me" : "/v1/reactions/summary";
  const pages = await Promise.all((["EMOJI", "MEME_EMOJI"] as const).map((emojiType) =>
    readAll<CatalogReactionSummary>(path, new URLSearchParams({ targetId, targetType, emojiType, size: "50" }), true),
  ));
  return pages.flat();
}

export function addCatalogReaction(targetId: string, resource: CatalogReactionResource, suppressErrorModal = false) {
  return requestPostJson<{ id: string }>("/v1/reactions", {
    method: "POST",
    showSuccess: false,
    suppressErrorModal,
    body: {
      targetId,
      targetType,
      entitlementId: resource.entitlementId,
      ...(resource.type === "emoji" ? { emojiId: resource.id } : { memeEmojiId: resource.id }),
    },
  });
}

export function cancelCatalogReaction(reactionId: string) {
  return requestPostJson<void>("/v1/reactions/" + encodeURIComponent(reactionId), {
    method: "DELETE",
    showSuccess: false,
  });
}

export function reactionKey(type: EmojiType, id: string) {
  return type + ":" + id;
}
