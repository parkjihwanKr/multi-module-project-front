import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import {
  PRODUCT_CATEGORY_CODES,
  PRODUCT_TAG_CODES,
  type ProductCategoryCode,
  type ProductStatusCode,
  type ProductTagCode,
} from "../constants/types";
import type { ProductSummary } from "../types";
import { toPublicProductImageUrl } from "../utils/productImage";

export type ProductSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  status?: string;
  mine?: boolean;
};

type ProductSummaryPageApiItem = {
  id: string;
  name?: string | null;
  description?: string | null;
  price?: number | string | null;
  categories?: string | null;
  ownerNickname?: string | null;
  createdAt?: string | null;
  certificateKeyList?: string[] | null;
  imageKeyList?: string[] | null;
  coverImageKey?: string | null;
  certVisibility: boolean;
};

export type ProductSummaryPageResult = {
  items: ProductSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};

type PageResult<T> = {
  items?: T[] | null;
  nextCursor?: string | null;
  hasMore?: boolean;
};

const categoryCodes = new Set<string>(PRODUCT_CATEGORY_CODES);
const tagCodes = new Set<string>(PRODUCT_TAG_CODES);
const PRODUCT_STATUS_CODES = new Set<string>([
  "ACTIVE",
  "ON_SALE",
  "SOLD_OUT",
  "REVIEW_PENDING",
  "REJECTED",
  "COMING_SOON",
  "DELETED",
]);

export async function getProductSummaryPage(
  accessToken: string,
  request: ProductSummaryPageRequest = {},
): Promise<ProductSummaryPageResult> {
  const url = new URL("/v1/products/summarized", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  url.searchParams.set("status", request.status ?? "ON_SALE");
  url.searchParams.set("mine", String(request.mine ?? false));

  if (request.cursor) {
    url.searchParams.set("cursor", request.cursor);
  }

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await readStandardResponse<PageResult<ProductSummaryPageApiItem>>(response, "Get product summary page");

  return {
    items: (data.items ?? []).map((item) => toProductSummary(item, request.status)),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

function toProductSummary(item: ProductSummaryPageApiItem, requestedStatus?: string): ProductSummary {
  const category = toProductCategory(item.categories);
  const tag = toProductTag(category);
  const coverImageKey = item.coverImageKey || item.imageKeyList?.[0] || item.name || item.id;

  return {
    id: item.id,
    title: item.name?.trim() || "이름 없는 상품",
    category,
    tags: [tag],
    color: "BLACK",
    size: "M",
    status: toProductStatus(requestedStatus),
    type: "GENERAL",
    imageLabel: createImageLabel(coverImageKey, item.name ?? item.id),
    coverImageUrl: toPublicProductImageUrl(item.coverImageKey || item.imageKeyList?.[0]),
    tag: `#${tag}`,
    kind: "product",
  };
}

function toProductStatus(value: string | undefined): ProductStatusCode {
  const status = value?.trim().toUpperCase();
  return status && PRODUCT_STATUS_CODES.has(status) ? (status as ProductStatusCode) : "ON_SALE";
}

function toProductCategory(value: string | null | undefined): ProductCategoryCode {
  const normalized = value?.trim().toUpperCase();
  return normalized && categoryCodes.has(normalized) ? (normalized as ProductCategoryCode) : "GOODS";
}

function toProductTag(category: ProductCategoryCode): ProductTagCode {
  return tagCodes.has(category) ? (category as ProductTagCode) : "DAILY";
}

function createImageLabel(key: string, fallback: string) {
  const filename = key.split("/").pop()?.split(".")[0] || fallback;
  return filename.replace(/[-_]/g, " ").slice(0, 18).toUpperCase();
}
