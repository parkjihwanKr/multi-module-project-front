import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import {
  PRODUCT_CATEGORY_CODES,
  PRODUCT_TAG_CODES,
  type ProductCategoryCode,
  type ProductTagCode,
} from "../constants/types";
import type { ProductSummary } from "../types";

export type ProductSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  status?: string;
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

export async function getProductSummaryPage(
  accessToken: string,
  request: ProductSummaryPageRequest = {},
): Promise<ProductSummaryPageResult> {
  const url = new URL("/v1/products/summarized", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  url.searchParams.set("status", request.status ?? "ON_SALE");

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
    items: (data.items ?? []).map(toProductSummary),
    nextCursor: data.nextCursor ?? null,
    hasMore: Boolean(data.hasMore),
  };
}

function toProductSummary(item: ProductSummaryPageApiItem): ProductSummary {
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
    status: "ON_SALE",
    type: "GENERAL",
    imageLabel: createImageLabel(coverImageKey, item.name ?? item.id),
    tag: `#${tag}`,
    kind: "product",
  };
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
