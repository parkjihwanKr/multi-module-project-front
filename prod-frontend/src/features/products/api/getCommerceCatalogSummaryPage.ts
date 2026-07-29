import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { ProductSummary } from "../types";

export type CommerceCatalogSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  type?: "ALL" | "PRODUCT" | "MEME_EMOJI" | "EMOJI" | "EMOJI_ITEM";
};

type CommerceCatalogSummaryApiItem = {
  type?: string | null;
  targetId?: string | null;
  targetName?: string | null;
};

type PageResult<T> = {
  items?: T[] | null;
  nextCursor?: string | null;
  hasMore?: boolean;
};

export type CommerceCatalogSummaryPageResult = {
  items: ProductSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};

export async function getCommerceCatalogSummaryPage(
  request: CommerceCatalogSummaryPageRequest = {},
): Promise<CommerceCatalogSummaryPageResult> {
  const url = new URL("/v1/commerce-catalogs", API_GATEWAY);
  url.searchParams.set("type", request.type ?? "ALL");
  url.searchParams.set("size", String(request.size ?? 20));
  if (request.cursor) url.searchParams.set("cursor", request.cursor);

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });
  const data = await readStandardResponse<PageResult<CommerceCatalogSummaryApiItem>>(
    response,
    "Get commerce catalog summary page",
  );

  return {
    items: (data.items ?? []).flatMap(toProductSummary),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

function toProductSummary(item: CommerceCatalogSummaryApiItem): ProductSummary[] {
  const id = item.targetId?.trim();
  if (!id) return [];

  const type = item.type?.trim().toUpperCase() ?? "PRODUCT";
  const isMemeEmoji = type === "MEME_EMOJI" || type === "MEMEEMOJI";
  const isEmoji = type === "EMOJI" || type === "EMOJI_ITEM";
  const title = item.targetName?.trim() || "이름 없는 상품";

  return [{
    id,
    title,
    category: "GOODS",
    tags: ["DAILY"],
    color: "BLACK",
    size: "M",
    status: "ON_SALE",
    type: isMemeEmoji ? "MEME_EMOJI" : isEmoji ? "EMOJI" : "GENERAL",
    imageLabel: isMemeEmoji ? "MEME" : isEmoji ? "EMOJI" : "PRODUCT",
    tag: "#DAILY",
    kind: isMemeEmoji ? "mememoji" : isEmoji ? "emoji" : "product",
  }];
}
