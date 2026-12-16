import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { ProductStatusCode } from "../constants/types";
import type { ProductSummary } from "../types";
import { toPublicProductImageUrl } from "../utils/productImage";

export type EmojiPackSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  sort?: "LATEST" | "OLDEST";
  status?: string;
};

type EmojiPackSummaryApiItem = {
  createdAt?: string | null;
  description?: string | null;
  id: string;
  name?: string | null;
  primaryImageKey?: string | null;
  status?: string | null;
};

type PageResult<T> = {
  hasMore?: boolean;
  items?: T[] | null;
  nextCursor?: string | null;
};

export type EmojiPackSummaryPageResult = {
  hasMore: boolean;
  items: ProductSummary[];
  nextCursor: string | null;
};

export async function getEmojiPackSummaryPage(
  accessToken: string,
  request: EmojiPackSummaryPageRequest = {},
): Promise<EmojiPackSummaryPageResult> {
  const url = new URL("/v1/emojis/summarized", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  url.searchParams.set("sort", request.sort ?? "LATEST");
  url.searchParams.set("status", request.status ?? "ACTIVE");
  url.searchParams.set("mine", "false");
  if (request.cursor) url.searchParams.set("cursor", request.cursor);

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const data = await readStandardResponse<PageResult<EmojiPackSummaryApiItem>>(
    response,
    "Get emoji pack summary page",
  );

  return {
    items: (data.items ?? []).map(toProductSummary),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

function toProductSummary(item: EmojiPackSummaryApiItem): ProductSummary {
  const imageKey = item.primaryImageKey || item.name || item.id;
  return {
    id: item.id,
    title: item.name?.trim() || "이름 없는 이모지",
    category: "DIGITAL",
    tags: ["DIGITAL"],
    color: "YELLOW",
    size: "S",
    status: toProductStatus(item.status),
    type: "EMOJI",
    imageLabel: createImageLabel(imageKey, item.name ?? item.id),
    coverImageUrl: toPublicProductImageUrl(item.primaryImageKey),
    tag: "#DIGITAL",
    kind: "emoji",
  };
}

function toProductStatus(status: string | null | undefined): ProductStatusCode {
  const value = status?.trim().toUpperCase();
  return value === "ACTIVE" ? "ACTIVE" : "ON_SALE";
}

function createImageLabel(key: string, fallback: string) {
  const filename = key.split("/").pop()?.split(".")[0] || fallback;
  return filename.replace(/[-_]/g, " ").slice(0, 18).toUpperCase();
}
