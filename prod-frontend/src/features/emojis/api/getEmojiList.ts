import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { EmojiItem } from "../../memeemojis/types";

type EmojiPackSummary = {
  id?: string | null;
  itemId?: string | null;
  name?: string | null;
  description?: string | null;
  status?: string | null;
  ownerNickname?: string | null;
  purchasedAt?: string | null;
  emojiItemCoverImageKey?: string | null;
  emojiItemImageKeyList?: string[] | null;
};
type PageResponse<T> = {
  items?: T[];
  content?: T[];
  results?: T[];
  nextCursor?: string | null;
  hasMore?: boolean;
};

const PAGE_SIZE = 10;

export async function getEmojiList(request: { isDerivative?: boolean } = {}): Promise<EmojiItem[]> {
  const items: EmojiPackSummary[] = [];
  let cursor: string | null = null;
  let hasMore = true;

  while (hasMore) {
    const url = new URL("/v1/my-emoji-items", API_GATEWAY);
    url.searchParams.set("type", "EMOJI");
    url.searchParams.set("size", String(PAGE_SIZE));
    if (request.isDerivative !== undefined) url.searchParams.set("isDerivative", String(request.isDerivative));
    if (cursor) url.searchParams.set("cursor", cursor);

    const response = await fetch(url, {
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: { Accept: "application/json" },
    });
    const page = await readStandardResponse<PageResponse<EmojiPackSummary> | EmojiPackSummary[]>(
      response,
      "Get my emoji item entitlements",
    );
    const pageItems = Array.isArray(page) ? page : page.items ?? page.content ?? page.results ?? [];
    items.push(...pageItems);
    cursor = Array.isArray(page) ? null : page.nextCursor ?? null;
    hasMore = !Array.isArray(page) && Boolean(page.hasMore && cursor);
  }

  return items.flatMap(({
    id, itemId, name, description, status, ownerNickname, purchasedAt, emojiItemCoverImageKey, emojiItemImageKeyList,
  }) => {
    const emojiId = itemId || id;
    return emojiId && name?.trim()
      ? [{
          id: emojiId,
          label: name.trim(),
          description: description?.trim() || undefined,
          entitlementStatus: status ?? undefined,
          ownerNickname: ownerNickname?.trim() || undefined,
          purchasedAt: purchasedAt ?? undefined,
          symbol: "😊",
          coverImageKey: emojiItemCoverImageKey ?? undefined,
          imageKeys: emojiItemImageKeyList ?? [],
        }]
      : [];
  });
}
