import type { ProductCategoryFilter } from "../../products/constants/productFilters";
import type { ChatbotSaleStatus } from "../../customer-support/constants/chatbotFilters";
import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type ProductSearchRequest = {
  category?: ProductCategoryFilter;
  type?: "" | "product" | "emoji" | "mememoji" | "emojiItem";
  keyword: string;
  tag?: string;
  status?: ChatbotSaleStatus;
  cursor?: string | null;
  limit?: number;
};

export type CatalogSearchItem = {
  searchBoostScore?: number | null;
  id: string;
  sourceType: "PRODUCT" | "EMOJI" | "MEME_EMOJI" | "EMOJI_ITEM";
  title: string;
  description: string;
  category: string;
  color: string[];
  size: string[];
  tags: string[];
  price: string;
  coverImageKey: string;
  status: "ON_SALE" | "COMING_SOON";
};

export type ProductSearchPage = {
  items: CatalogSearchItem[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ProductRecommendationRequest = Omit<ProductSearchRequest, "keyword"> & {
  keyword?: string;
  name?: string;
  description?: string;
  tags?: string[];
};

export async function requestProductSearch(
  request: ProductSearchRequest,
  signal?: AbortSignal,
): Promise<ProductSearchPage> {
  return searchCatalogs("/v1/commerce-catalogs/search", request, signal);
}

export async function requestProductRecommendations(
  request: ProductRecommendationRequest,
  signal?: AbortSignal,
): Promise<ProductSearchPage> {
  return searchCatalogs("/v1/commerce-catalogs/search/recommendations",
    { ...request, keyword: request.keyword ?? "" }, signal, request);
}

async function searchCatalogs(
  path: string,
  { category = "", type = "", keyword, tag = "", status = "", cursor, limit = 20 }: ProductSearchRequest,
  signal?: AbortSignal,
  recommendation?: ProductRecommendationRequest,
): Promise<ProductSearchPage> {
  const url = new URL(path, API_GATEWAY);
  const sourceType = toSourceType(type);
  const normalizedTag = tag.trim().replace(/^#/, "").toUpperCase();
  if (keyword.trim()) url.searchParams.set("q", keyword.trim());
  if (recommendation?.name?.trim()) url.searchParams.set("name", recommendation.name.trim());
  if (recommendation?.description?.trim()) url.searchParams.set("description", recommendation.description.trim());
  if (sourceType) url.searchParams.set("type", sourceType);
  if (category) url.searchParams.set("category", category);
  if (normalizedTag) url.searchParams.set("tags", normalizedTag);
  if (recommendation?.tags?.length) url.searchParams.set("tags", recommendation.tags.join(","));
  if (status) url.searchParams.set("status", status);
  if (cursor) url.searchParams.set("nextToken", cursor);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("sort", "RELEVANCE");
  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(28000)]) : AbortSignal.timeout(28000),
  });
  return readStandardResponse<ProductSearchPage>(response, "상품 검색", {
    showSuccess: false, suppressErrorModal: true,
    failureMessage: "상품 검색에 실패했습니다. 잠시 후 다시 시도해 주세요.",
  });
}

function toSourceType(category: ProductSearchRequest["type"]): CatalogSearchItem["sourceType"] | null {
  switch (category) {
    case "product": return "PRODUCT";
    case "emoji": return "EMOJI";
    case "mememoji": return "MEME_EMOJI";
    case "emojiItem": return "EMOJI_ITEM";
    default: return null;
  }
}
