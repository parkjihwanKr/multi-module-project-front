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

type ProductDetailsApiResponse = {
  id: string;
  name: string;
  description: string;
  price: number | string;
  status: string | null;
  categories: string | null;
  color?: string | null;
  size?: string | null;
  ownerNickname: string | null;
  createdAt: string | null;
  updatedAt?: string | null;
  certificatesToString?: string[] | null;
  imageListToString?: string[] | null;
  coverImageKey?: string | null;
  imageKeyList?: string[] | null;
  tags?: string[] | null;
  certVisibility: boolean;
  viewCount: number;
};

export type ProductDetail = Pick<ProductSummary, "id" | "title" | "tag" | "imageLabel" | "kind"> & {
  price: number;
  detail: string;
  status: string;
  category: string;
  color: string;
  ownerNickname: string;
  createdAt: string;
  updatedAt: string;
  certificates: string[];
  imageLabels: string[];
  coverImageKey: string;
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
  accessToken?: string,
): Promise<ProductDetail | null> {
  if (!productId) {
    return null;
  }

  try {
    const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}`, API_GATEWAY), {
      method: "GET",
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: {
        Accept: "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });

    const data = await readStandardResponse<ProductDetailsApiResponse>(response, "Product detail request");
    return toProductDetail(data);
  } catch {
    return getMockProductDetail(productId);
  }
}

function toProductDetail(response: ProductDetailsApiResponse): ProductDetail {
  const category = response.categories ?? "PRODUCT";
  const imageKeys = response.imageKeyList?.length ? response.imageKeyList : response.imageListToString ?? [];
  const coverImageKey = response.coverImageKey ?? imageKeys[0] ?? response.name;

  return {
    id: response.id,
    title: response.name,
    tag: `#${category}`,
    imageLabel: createImageLabel(coverImageKey, response.name),
    kind: toProductKind(category),
    price: Number(response.price) || 0,
    detail: response.description || "상품 상세 설명이 준비 중입니다.",
    status: response.status ?? "UNKNOWN",
    category,
    color: response.color ?? "-",
    ownerNickname: response.ownerNickname ?? "MeMeowHub 셀러",
    createdAt: response.createdAt ?? "",
    updatedAt: response.updatedAt ?? response.createdAt ?? "",
    certificates: response.certificatesToString ?? [],
    imageLabels: createProductImageLabels(coverImageKey, imageKeys, response.name),
    coverImageKey,
    imageKeys,
    certVisibility: response.certVisibility,
    size: response.size ?? "-",
    viewCount: response.viewCount,
    seller: {
      name: response.ownerNickname ?? "MeMeowHub 셀러",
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
    certificates: isFreshBox ? ["origin-certificate.pdf", "freshness-report.pdf", "seller-license.pdf"] : [],
    imageLabels,
    coverImageKey: product.imageLabel,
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

function toProductKind(category: string): ProductSummary["kind"] {
  const normalized = category.toUpperCase();
  if (normalized.includes("MEME")) return "mememoji";
  if (normalized.includes("EMOJI")) return "emoji";
  return "product";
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
