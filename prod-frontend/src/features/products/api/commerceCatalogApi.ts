import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { ProductCategoryCode, ProductStatusCode, ProductTagCode } from "../constants/types";

export type CommerceCatalogType = "ALL" | "PRODUCT" | "EMOJI" | "MEME_EMOJI" | "EMOJI_ITEM";

export type CommerceCatalogSummaryRequest = {
  category?: ProductCategoryCode;
  cursor?: string | null;
  size?: number;
  status?: ProductStatusCode;
  /** 여러 상태는 하나의 status query parameter에 쉼표로 전달한다. */
  statuses?: readonly ProductStatusCode[];
  tags?: readonly ProductTagCode[];
  type?: CommerceCatalogType;
};

export type CommerceCatalogSummaryItem = {
  searchBoostScore?: number | null;
  type?: string | null;
  targetId?: string | null;
  targetName?: string | null;
  price?: string | null;
  tags?: ProductTagCode[] | null;
  categories?: ProductCategoryCode | null;
  color?: string[] | null;
  status?: string | null;
  saleStartAt?: string | null;
  saleEndAt?: string | null;
  targetSaleStartAt?: string | null;
  targetSaleEndAt?: string | null;
  thumbnailImageKey?: string | null;
  imageKeyList?: string[] | null;
};

export type CommerceCatalogPage<T> = {
  items?: T[] | null;
  nextCursor?: string | null;
  hasMore?: boolean;
};

export type CommerceCatalogRequestOptions = {
  suppressErrorModal?: boolean;
};

export type CommerceCatalogSearchRequest = {
  q?: string;
  tags?: string;
  type?: Exclude<CommerceCatalogType, "ALL">;
};

export const commerceCatalogApi = {
  getNoAuthSummary: (request: CommerceCatalogSummaryRequest = {}) =>
    getSummary<CommerceCatalogSummaryItem>("/v1/commerce-catalogs", request, undefined, "Get public commerce catalog summary page"),

  getSummary: (
    accessToken: string,
    request: CommerceCatalogSummaryRequest = {},
    options: CommerceCatalogRequestOptions = {},
  ) => getSummary<CommerceCatalogSummaryItem>(
    "/v1/commerce-catalogs/my",
    request,
    accessToken,
    "Get commerce catalog summary page",
    options,
  ),

  getNoAuthItem: <T>(catalogId: string) =>
    getItem<T>(`/v1/commerce-catalogs/${encodeURIComponent(catalogId)}`, undefined, "Get public commerce catalog item"),

  getItem: <T>(accessToken: string, catalogId: string) =>
    getItem<T>(`/v1/commerce-catalogs/my/${encodeURIComponent(catalogId)}`, accessToken, "Get commerce catalog item"),

  search: <T>(request: CommerceCatalogSearchRequest) =>
    getSearch<T>(request),
};

async function getSummary<T>(
  path: string,
  request: CommerceCatalogSummaryRequest,
  accessToken: string | undefined,
  operation: string,
  options: CommerceCatalogRequestOptions = {},
): Promise<CommerceCatalogPage<T>> {
  const url = new URL(path, API_GATEWAY);
  url.searchParams.set("type", request.type ?? "ALL");
  url.searchParams.set("size", String(request.size ?? 20));
  if (request.cursor) url.searchParams.set("cursor", request.cursor);
  if (request.category) url.searchParams.set("category", request.category);
  if (request.tags?.length) url.searchParams.set("tags", request.tags.join(","));
  const statuses = request.statuses?.length ? request.statuses : request.status ? [request.status] : [];
  if (statuses.length) url.searchParams.set("status", statuses.join(","));

  const response = await fetch(url, getOptions(accessToken));
  return readStandardResponse<CommerceCatalogPage<T>>(response, operation, {
    suppressErrorModal: options.suppressErrorModal,
  });
}

async function getItem<T>(path: string, accessToken: string | undefined, operation: string): Promise<T> {
  const response = await fetch(new URL(path, API_GATEWAY), getOptions(accessToken));
  return readStandardResponse<T>(response, operation);
}

async function getSearch<T>(request: CommerceCatalogSearchRequest): Promise<T> {
  const url = new URL("/v1/commerce-catalogs/search", API_GATEWAY);
  if (request.q) url.searchParams.set("q", request.q);
  if (request.type) url.searchParams.set("type", request.type);
  if (request.tags) url.searchParams.set("tags", request.tags);

  const response = await fetch(url, getOptions(undefined));
  return readStandardResponse<T>(response, "Search commerce catalog");
}

function getOptions(accessToken: string | undefined): RequestInit {
  return {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
  };
}
