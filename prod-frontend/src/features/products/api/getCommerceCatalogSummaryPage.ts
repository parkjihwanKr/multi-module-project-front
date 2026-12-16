import {
  commerceCatalogApi,
  type CommerceCatalogRequestOptions,
  type CommerceCatalogSummaryItem,
  type CommerceCatalogSummaryRequest,
} from "./commerceCatalogApi";
import type { ProductSummary } from "../types";
import { toPublicProductImageUrl } from "../utils/productImage";

export type CommerceCatalogSummaryPageRequest = CommerceCatalogSummaryRequest;

export type CommerceCatalogSummaryPageResult = {
  items: ProductSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};

export async function getCommerceCatalogSummaryPage(
  request: CommerceCatalogSummaryPageRequest = {},
): Promise<CommerceCatalogSummaryPageResult> {
  const data = await commerceCatalogApi.getNoAuthSummary(request);

  return {
    items: (data.items ?? []).flatMap((item) => toProductSummary(item)),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

/** Authenticated catalog summary endpoint: GET /v1/commerce-catalogs/my. */
export async function getMyCommerceCatalogSummaryPage(
  accessToken: string,
  request: CommerceCatalogSummaryPageRequest = {},
  options: CommerceCatalogRequestOptions = {},
): Promise<CommerceCatalogSummaryPageResult> {
  const data = await commerceCatalogApi.getSummary(accessToken, request, options);

  return {
    items: (data.items ?? []).flatMap((item) => toProductSummary(item)),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

export function toProductSummary(item: CommerceCatalogSummaryItem): ProductSummary[] {
  const id = item.targetId?.trim();
  if (!id) return [];

  const type = item.type?.trim().toUpperCase() ?? "PRODUCT";
  const isMemeEmoji = type === "MEME-EMOJI" || type === "MEME_EMOJI" || type === "MEMEEMOJI";
  const isEmoji = type === "EMOJI";
  const title = item.targetName?.trim() || "이름 없는 상품";

  return [{
    searchBoostScore: item.searchBoostScore ?? 0,
    id,
    title,
    category: item.categories || "GOODS",
    tags: item.tags ?? [],
    price: item.price != null && item.price.trim() !== "" && Number.isFinite(Number(item.price)) && Number(item.price) >= 0 ? Number(item.price) : null,
    color: (item.color?.[0] ?? "DEFAULT") as ProductSummary["color"],
    size: "M",
    status: toCatalogStatus(item.status),
    type: isMemeEmoji ? "MEME_EMOJI" : isEmoji ? "EMOJI" : type === "EMOJI_ITEM" ? "EMOJI_ITEM" : "GENERAL",
    imageLabel: isMemeEmoji ? "MEME" : isEmoji ? "EMOJI" : type === "EMOJI_ITEM" ? "EMOJI ITEM" : "PRODUCT",
    tag: item.tags?.[0] ? `#${item.tags[0]}` : "",
    kind: isMemeEmoji ? "mememoji" : isEmoji ? "emoji" : "product",
    saleStartAt: item.saleStartAt,
    saleEndAt: item.saleEndAt,
    // 백엔드 배포 전 응답과의 호환성을 위해 기존 판매 기간 필드를 보완값으로 사용한다.
    targetSaleStartAt: item.targetSaleStartAt ?? item.saleStartAt,
    targetSaleEndAt: item.targetSaleEndAt ?? item.saleEndAt,
    thumbnailImageKey: item.thumbnailImageKey,
    imageKeyList: item.imageKeyList ?? [],
    coverImageUrl: toPublicProductImageUrl(item.thumbnailImageKey || item.imageKeyList?.[0]),
  }];
}

function toCatalogStatus(value: string | null | undefined): ProductSummary["status"] {
  const status = value?.trim().toUpperCase();
  const supported = ["ACTIVE", "ON_SALE", "TEMPORARILY_SOLD_OUT", "SOLD_OUT", "SALE_ENDED", "REVIEW_PENDING", "REJECTED", "COMING_SOON", "DELETED"];
  return status && supported.includes(status) ? status as ProductSummary["status"] : "ON_SALE";
}
