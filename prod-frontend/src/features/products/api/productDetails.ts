import { commerceCatalogApi } from "./commerceCatalogApi";
import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { products } from "../constants/mockProducts";
import type { ProductSummary } from "../types";

export type ProductReview = {
  id: string;
  author: string;
  content: string;
  commentCount: number;
  reactionCount: number;
};

export type ProductSeller = {
  name: string;
  rating: number;
  responseRate: number;
  shippedFrom: string;
};

export type ProductStockVariant = {
  inventoryId: string;
  color: string;
  size: string;
  quantity: number;
  availableQty: number;
  reservedQty: number;
  totalQty: number;
};

export type ProductDetailsApiResponse = {
  id: string;
  sourceId?: string | null;
  sourceType?: string | null;
  name: string;
  description: string;
  price: number | string;
  status: string | null;
  category?: string | null;
  categories?: string | null;
  color?: string[] | string | null;
  size?: string[] | string | null;
  variants?: ProductStockVariant[] | null;
  ownerNickname: string | null;
  createdAt: string | null;
  updatedAt?: string | null;
  saleStartAt?: string | null;
  saleEndAt?: string | null;
  certificatesToString?: string[] | null;
  coverImageKey?: string | null;
  thumbnailImageKey?: string | null;
  thumbnailProductImageKey?: string | null;
  imageKeyList?: string[] | null;
  tags?: string[] | null;
  certVisibility: boolean;
  viewCount: number;
};

export type ProductDetail = Pick<ProductSummary, "id" | "title" | "tag" | "imageLabel" | "kind"> & {
  price: number;
  priceAvailable?: boolean;
  primaryTag?: string;
  detail: string;
  status: string;
  category: string;
  color: string;
  colors?: string[];
  sizes?: string[];
  variants?: ProductStockVariant[];
  ownerNickname: string;
  createdAt: string;
  updatedAt: string;
  saleStartAt: string;
  saleEndAt: string;
  certificates: string[];
  imageLabels: string[];
  coverImageKey: string;
  thumbnailProductImageKey?: string;
  imageKeys: string[];
  certVisibility: boolean;
  size: string;
  viewCount: number;
  reviews: ProductReview[];
  seller: ProductSeller;
  tags: string[];
};

const productPrices: Record<string, number> = {
  "daily-hoodie": 32900,
  "mood-lamp": 24900,
  "mini-speaker": 45900,
  "fresh-box": 18900,
  "emoji-smile-pack": 5900,
  "mememoji-reaction": 7900,
};

export async function getProductDetail(
  productId: string | undefined,
): Promise<ProductDetail | null> {
  if (!productId) {
    return null;
  }

  try {
    const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}`, API_GATEWAY), {
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: { Accept: "application/json" },
    });
    const data = await readStandardResponse<ProductDetailsApiResponse>(response, "Product detail request");
    return toProductDetail(data, "product");
  } catch {
    return getMockProductDetail(productId);
  }
}

export async function getBurstProductDetail(productId: string): Promise<ProductDetail> {
  const response = await fetch(new URL(`/v1/products/burst/${encodeURIComponent(productId)}`, API_GATEWAY), {
    credentials: REQUEST_CREDENTIALS.INCLUDE, headers: { Accept: "application/json" },
  });
  const data = await readStandardResponse<ProductDetailsApiResponse>(response, "Burst product detail request");
  return toProductDetail(data, "product");
}

export async function getProductSourceDetail(
  productId: string | undefined,
  accessToken: string,
): Promise<ProductDetail | null> {
  if (!productId) return null;

  return getCommerceCatalogItemDetail("product", productId, accessToken);
}

type EmojiLikeDetailsApiResponse = {
  id: string;
  name: string;
  description?: string | null;
  status?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  saleStartAt?: string | null;
  saleEndAt?: string | null;
  emojiImageRefs?: Array<{ fileKey?: string | null; originalFilename?: string | null; primary?: boolean | null }> | null;
};

export async function getEmojiLikeProductDetail(
  type: "emoji" | "meme-emoji",
  id: string | undefined,
  accessToken?: string,
): Promise<ProductDetail | null> {
  if (!id) return null;

  return getNoAuthCommerceCatalogItemDetail(type, id);

  /* Legacy source-domain mapping kept temporarily for the moderation-only endpoints. */

  const sourceId = id as string;
  const path = type === "emoji" ? `/v1/emojis/${encodeURIComponent(sourceId)}` : `/v1/meme-emojis/${encodeURIComponent(sourceId)}`;
  const response = await fetch(new URL(path, API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
  });
  const data = await readStandardResponse<EmojiLikeDetailsApiResponse>(response, "Emoji detail request");
  const images = data.emojiImageRefs ?? [];
  const coverImageKey = images.find((image) => image.primary)?.fileKey || images[0]?.fileKey || data.name;
  const category = type === "emoji" ? "EMOJI" : "MEME_EMOJI";

  return {
    id: data.id,
    title: data.name,
    tag: `#${category}`,
    imageLabel: data.name,
    kind: type === "emoji" ? "emoji" : "mememoji",
    price: 0,
    detail: data.description || "등록된 설명이 없습니다.",
    status: data.status || "PENDING",
    category,
    color: "-",
    ownerNickname: "나",
    createdAt: data.createdAt || "",
    updatedAt: data.updatedAt || data.createdAt || "",
    saleStartAt: data.saleStartAt || "",
    saleEndAt: data.saleEndAt || "",
    certificates: [],
    imageLabels: images.map((image) => image.originalFilename || data.name),
    coverImageKey,
    imageKeys: images.map((image) => image.fileKey).filter((key): key is string => Boolean(key)),
    certVisibility: false,
    size: "-",
    viewCount: 0,
    seller: { name: "나", rating: 0, responseRate: 0, shippedFrom: "-" },
    tags: [`#${category}`],
    reviews: [],
  };
}

export async function getCommerceCatalogItemDetail(
  type: "product" | "emoji" | "meme-emoji",
  sourceId: string,
  accessToken: string,
): Promise<ProductDetail> {
  const data = await commerceCatalogApi.getItem<ProductDetailsApiResponse>(
    accessToken,
    toCommerceCatalogId(type, sourceId),
  );
  return toProductDetail(data, type);
}

export async function getNoAuthCommerceCatalogItemDetail(
  type: "product" | "emoji" | "meme-emoji",
  sourceId: string,
): Promise<ProductDetail> {
  const data = await commerceCatalogApi.getNoAuthItem<ProductDetailsApiResponse>(
    toCommerceCatalogId(type, sourceId),
  );
  return toProductDetail(data, type);
}

function toProductDetail(
  response: ProductDetailsApiResponse,
  resourceType: "product" | "emoji" | "meme-emoji",
): ProductDetail {
  const category = response.category ?? response.categories ?? response.sourceType ?? "PRODUCT";
  const imageKeys = response.imageKeyList ?? [];
  const coverImageKey = response.coverImageKey ?? imageKeys[0] ?? response.thumbnailImageKey ?? response.name;
  const thumbnailProductImageKey = (response.thumbnailProductImageKey ?? response.thumbnailImageKey)?.trim() || undefined;
  const ownerNickname = response.ownerNickname?.trim() || "-";

  return {
    id: response.sourceId ?? response.id,
    title: response.name,
    tag: `#${category}`,
    imageLabel: createImageLabel(coverImageKey, response.name),
    kind: resourceType === "emoji" ? "emoji" : resourceType === "meme-emoji" ? "mememoji" : "product",
    price: Number(response.price) || 0,
    priceAvailable: response.price != null && String(response.price).trim() !== "" && Number.isFinite(Number(response.price)) && Number(response.price) >= 0,
    primaryTag: response.tags?.[0]?.trim() || undefined,
    detail: response.description || "상품 상세 설명이 준비 중입니다.",
    status: response.status ?? "UNKNOWN",
    category,
    color: formatOptions(response.color),
    colors: optionCodes(response.color),
    sizes: optionCodes(response.size),
    variants: response.variants ?? [],
    ownerNickname,
    createdAt: response.createdAt ?? "",
    updatedAt: response.updatedAt ?? response.createdAt ?? "",
    saleStartAt: response.saleStartAt ?? "",
    saleEndAt: response.saleEndAt ?? "",
    certificates: response.certificatesToString ?? [],
    imageLabels: createProductImageLabels(coverImageKey, imageKeys, response.name),
    coverImageKey,
    thumbnailProductImageKey,
    imageKeys,
    certVisibility: response.certVisibility,
    size: formatOptions(response.size),
    viewCount: response.viewCount,
    seller: {
      name: ownerNickname,
      rating: 4.8,
      responseRate: 97,
      shippedFrom: "MeMeowHub 물류센터",
    },
    tags: toProductTags(response.tags, category, response.status, response.ownerNickname),
    reviews: createMockReviews(response.id),
  };
}

function getMockProductDetail(productId: string): ProductDetail | null {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return null;
  }

  const isFreshBox = product.id === "fresh-box";
  const imageLabels = isFreshBox
    ? Array.from({ length: 10 }, (_, index) => `FOOD ${index + 1}`)
    : createProductImageLabels(product.imageLabel, [], product.title);

  return {
    ...product,
    price: productPrices[product.id] ?? 12900,
    detail: `${product.title}는 MeMeowHub 감성을 담은 상품입니다. 일상에서 가볍게 즐기기 좋도록 구성했습니다.`,
    status: "ON_SALE",
    category: product.kind.toUpperCase(),
    color: product.color,
    ownerNickname: "MeMeowHub 셀러",
    createdAt: new Date(2026, 5, 5).toISOString(),
    updatedAt: new Date(2026, 5, 5).toISOString(),
    saleStartAt: "",
    saleEndAt: "",
    certificates: isFreshBox ? ["origin-certificate.pdf", "freshness-report.pdf", "seller-license.pdf"] : [],
    imageLabels,
    coverImageKey: product.imageLabel,
    thumbnailProductImageKey: product.imageLabel,
    imageKeys: imageLabels,
    certVisibility: isFreshBox,
    size: product.size,
    viewCount: 1248,
    seller: {
      name: "MeMeowHub 셀러",
      rating: 4.8,
      responseRate: 97,
      shippedFrom: "서울 물류센터",
    },
    tags: createApiProductTags(product.kind.toUpperCase(), "ON_SALE", "MeMeowHub"),
    reviews: createMockReviews(product.id),
  };
}

function createProductImageLabels(coverImageKey: string, imageKeys: string[], fallback: string): string[] {
  const labels = [coverImageKey, ...imageKeys].filter(Boolean).map((key) => createImageLabel(key, fallback));
  return Array.from(new Set(labels.length ? labels : [fallback])).slice(0, 10);
}

function createImageLabel(key: string, fallback: string) {
  const filename = key.split("/").pop()?.split(".")[0] || fallback;
  return filename.replace(/[-_]/g, " ").slice(0, 18).toUpperCase();
}

function createApiProductTags(category: string | null, status: string | null, ownerNickname: string | null): string[] {
  return Array.from(new Set([
    category ? `#${category}` : "#PRODUCT",
    status ? `#${status}` : "#ON_SALE",
    ownerNickname ? `#${ownerNickname}` : "#MeMeowHub",
  ])).slice(0, 4);
}

function toProductTags(
  tags: string[] | null | undefined,
  category: string | null,
  status: string | null,
  ownerNickname: string | null,
) {
  const productTags = tags
    ?.map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));

  return productTags?.length ? Array.from(new Set(productTags)).slice(0, 4) : createApiProductTags(category, status, ownerNickname);
}

function toCommerceCatalogId(
  type: "product" | "emoji" | "meme-emoji",
  sourceId: string,
) {
  if (sourceId.includes("#")) return sourceId;
  const sourceType = type === "product" ? "PRODUCT" : type === "emoji" ? "EMOJI" : "MEME_EMOJI";
  return `${sourceType}#${sourceId}`;
}

function createMockReviews(productId: string): ProductReview[] {
  const reviews = [
    { author: "민지", content: "색감이 은은해서 좋아요.", commentCount: 2, reactionCount: 0 },
    { author: "서연님", content: "패키징도 선물용으로 괜찮네요.", commentCount: 2, reactionCount: 0 },
    { author: "하늘색감", content: "실사용 후기 감사합니다.", commentCount: 2, reactionCount: 0 },
    { author: "따뜻한후기", content: "사진보다 실제 톤이 더 차분해 보여요.", commentCount: 2, reactionCount: 0 },
    { author: "officeMoodMaker", content: "책상 위에 두기 딱 좋았습니다.", commentCount: 2, reactionCount: 0 },
    { author: "memeCommerceLover", content: "배송 상태도 깔끔했습니다.", commentCount: 0, reactionCount: 0 },
    { author: "dailyReviewCollector", content: "다음 컬렉션도 기대됩니다.", commentCount: 0, reactionCount: 0 },
    { author: "softBeigePaletteUser", content: "친구에게 추천해도 괜찮겠어요.", commentCount: 0, reactionCount: 0 },
    { author: "productExperienceWriter", content: "가격대비 만족도가 좋네요.", commentCount: 0, reactionCount: 0 },
    { author: "calmDeskSetupReviewer", content: "리뷰 보고 구매했는데 성공입니다.", commentCount: 0, reactionCount: 0 },
  ];

  return reviews.map((review, index) => ({
    id: `${productId}-review-${index + 1}`,
    ...review,
  }));
}

export async function prepareMockTossPayment(product: ProductDetail, quantity: number) {
  return Promise.resolve({
    orderId: `mock-order-${product.id}-${Date.now()}`,
    orderName: product.title,
    amount: product.price * quantity,
    customerName: "MeMeowHub 고객",
  });
}

function formatOptions(values: string[] | string | null | undefined): string {
  return Array.isArray(values) ? values.join(", ") || "-" : values || "-";
}

function optionCodes(values: string[] | string | null | undefined): string[] {
  const options = Array.isArray(values) ? values : values ? values.split(/[,/]/) : [];
  return [...new Set(options.map((value) => value.trim()).filter((value) => value && value !== "-"))];
}
