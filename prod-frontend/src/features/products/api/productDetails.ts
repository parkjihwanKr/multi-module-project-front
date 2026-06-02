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

export type ProductDetail = ProductSummary & {
  price: number;
  detail: string;
  imageLabels: string[];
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

export async function getProductDetail(productId: string | undefined): Promise<ProductDetail | null> {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return null;
  }

  return Promise.resolve({
    ...product,
    price: productPrices[product.id] ?? 12900,
    detail: `${product.title}의 분위기와 MemeCommerce 감성을 담은 상품입니다. 일상에서 가볍게 쓰기 좋도록 구성했습니다.`,
    imageLabels: createProductImageLabels(product.imageLabel),
    seller: {
      name: "MemeCommerce 셀렉터",
      rating: 4.8,
      responseRate: 97,
      shippedFrom: "서울 물류센터",
    },
    tags: createProductTags(product.tag, product.kind),
    reviews: [
      {
        id: `${product.id}-review-1`,
        author: "meme-user",
        content: "화면에서 본 색감과 잘 맞고 패키징도 깔끔했어요.",
        commentCount: 24,
        reactionCount: 269,
      },
      {
        id: `${product.id}-review-2`,
        author: "office-maker",
        content: "선물용으로 주문했는데 반응이 좋았습니다.",
        commentCount: 24,
        reactionCount: 229,
      },
    ],
  });
}

function createProductImageLabels(imageLabel: string): string[] {
  return Array.from({ length: 4 }, (_, index) => (index === 0 ? imageLabel : `${imageLabel} ${index + 1}`));
}

function createProductTags(tag: string, kind: ProductSummary["kind"]): string[] {
  const kindTag = kind === "mememoji" ? "#밈모지" : kind === "emoji" ? "#이모지" : "#라이프";
  return Array.from(new Set([tag, kindTag, "#MemeCommerce", "#선물추천"])).slice(0, 5);
}

export async function prepareMockTossPayment(product: ProductDetail, quantity: number) {
  return Promise.resolve({
    orderId: `mock-order-${product.id}-${Date.now()}`,
    orderName: product.title,
    amount: product.price * quantity,
    customerName: "MemeCommerce 고객",
  });
}
