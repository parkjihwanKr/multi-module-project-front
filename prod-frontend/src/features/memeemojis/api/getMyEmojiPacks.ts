import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { toPublicProductImageUrl } from "../../products/utils/productImage";

type EmojiItemEntitlementSummaryApiItem = {
  itemType?: string | null;
  itemId?: string | null;
  name?: string | null;
  purchasedAt?: string | null;
  primaryImageKey?: string | null;
  emojiItemCoverImageKey?: string | null;
  emojiItemImageKeyList?: string[] | null;
};

type EmojiImageApiItem = {
  id?: string | null;
  fileId?: string | null;
  fileKey?: string | null;
  originalFilename?: string | null;
  primary?: boolean | null;
  status?: string | null;
};

type EmojiDetailApiResponse = {
  id: string;
  name?: string | null;
  description?: string | null;
  emojiImageRefs?: EmojiImageApiItem[] | null;
};

type MemeEmojiSummaryApiItem = {
  id: string;
  name?: string | null;
  createdAt?: string | null;
  primaryImageKey?: string | null;
};

type MemeEmojiDetailApiResponse = EmojiDetailApiResponse & {
  memeEmojiImageRefs?: EmojiImageApiItem[] | null;
  images?: EmojiImageApiItem[] | null;
};

type EmojiItemEntitlementSummaryPage = {
  items?: EmojiItemEntitlementSummaryApiItem[] | null;
  content?: EmojiItemEntitlementSummaryApiItem[] | null;
  results?: EmojiItemEntitlementSummaryApiItem[] | null;
};

type EmojiSummaryPage = { items?: MemeEmojiSummaryApiItem[] | null; content?: MemeEmojiSummaryApiItem[] | null; results?: MemeEmojiSummaryApiItem[] | null };

export type MyEmojiPackSummary = {
  id: string;
  name: string;
  createdAt: string | null;
  primaryImageUrl?: string;
  imageUrls?: string[];
  itemType?: string | null;
};

export type CustomEmojiResource = MyEmojiPackSummary & {
  type: "emoji" | "meme-emoji";
};

export type MyEmojiPackDetail = {
  id: string;
  name: string;
  description: string | null;
  images: Array<{ id: string; url?: string; originalFilename: string | null; primary: boolean; status: string | null }>;
};

type ReplacePrimaryImageResponse = {
  primaryImageId: string;
  primaryImageKey?: string | null;
};

export type EmojiItemEntitlementType = "EMOJI_ITEM" | "EMOJI" | "MEME_EMOJI";

export async function getMyEmojiPackSummaryPage(
  accessToken: string,
  type: EmojiItemEntitlementType = "EMOJI_ITEM",
): Promise<MyEmojiPackSummary[]> {
  const url = new URL("/v1/my-emoji-items", API_GATEWAY);
  url.searchParams.set("size", "10");
  url.searchParams.set("type", type);

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const page = await readStandardResponse<EmojiItemEntitlementSummaryPage | EmojiItemEntitlementSummaryApiItem[]>(response, "Get my emoji item entitlements");
  const items = Array.isArray(page) ? page : page.items ?? page.content ?? page.results ?? [];
  return items.flatMap((item) => item.itemId ? [{
    id: item.itemId,
    name: item.name?.trim() || "이름 없는 이모지",
    createdAt: item.purchasedAt ?? null,
    primaryImageUrl: toPublicProductImageUrl(item.emojiItemCoverImageKey ?? item.primaryImageKey),
    imageUrls: (item.emojiItemImageKeyList ?? []).map(toPublicProductImageUrl).filter((url): url is string => Boolean(url)),
    itemType: item.itemType,
  }] : []);
}

export async function getMyCustomEmojiResources(accessToken: string): Promise<CustomEmojiResource[]> {
  const [emojiItems, memeEmojiItems] = await Promise.all([
    getMyEmojiPackSummaryPage(accessToken),
    getMyMemeEmojiSummaryPage(accessToken),
  ]);
  return [
    ...emojiItems.map((item) => ({ ...item, type: "emoji" as const })),
    ...memeEmojiItems.map((item) => ({ ...item, type: "meme-emoji" as const })),
  ].sort((a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""));
}

export async function getMyEmojiPackDetail(accessToken: string, id: string): Promise<MyEmojiPackDetail> {
  return getCustomEmojiResourceDetail(accessToken, "emoji", id);
}

export async function getCustomEmojiResourceDetail(
  accessToken: string,
  type: "emoji" | "meme-emoji",
  id: string,
): Promise<MyEmojiPackDetail> {
  const path = type === "emoji" ? `/v1/emojis/${encodeURIComponent(id)}` : `/v1/meme-emojis/${encodeURIComponent(id)}`;
  const response = await fetch(new URL(path, API_GATEWAY), {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const data = await readStandardResponse<MemeEmojiDetailApiResponse>(response, "Get custom emoji resource detail");
  return {
    id: data.id,
    name: data.name?.trim() || "이름 없는 이모지",
    description: data.description ?? null,
    images: (data.emojiImageRefs ?? data.memeEmojiImageRefs ?? data.images ?? []).map((image, index) => ({
      id: image.id || image.fileId || `${data.id}-${index}`,
      url: toPublicProductImageUrl(image.fileKey),
      originalFilename: image.originalFilename ?? null,
      primary: Boolean(image.primary),
      status: image.status ?? null,
    })),
  };
}

export async function getMyMemeEmojiSummaryPage(accessToken: string): Promise<MyEmojiPackSummary[]> {
  const url = new URL("/v1/meme-emojis/summarized", API_GATEWAY);
  url.searchParams.set("size", "10");
  url.searchParams.set("sort", "LATEST");
  url.searchParams.set("mine", "true");
  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const page = await readStandardResponse<EmojiSummaryPage | MemeEmojiSummaryApiItem[]>(response, "Get my meme emoji packs");
  const items = Array.isArray(page) ? page : page.items ?? page.content ?? page.results ?? [];
  return items.map((item) => ({
    id: item.id,
    name: item.name?.trim() || "이름 없는 밈모지",
    createdAt: item.createdAt ?? null,
    primaryImageUrl: toPublicProductImageUrl(item.primaryImageKey),
  }));
}

export async function replacePrimaryEmojiImage(
  accessToken: string,
  emojiId: string,
  emojiImageId: string,
  replacedEmojiImageId: string,
): Promise<ReplacePrimaryImageResponse> {
  const response = await fetch(new URL(`/v1/emojis/${encodeURIComponent(emojiId)}/primary-image`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ emojiImageId, replacedEmojiImageId }),
  });
  return readStandardResponse<ReplacePrimaryImageResponse>(response, "Replace primary emoji image", { showSuccess: true });
}
