export const PRODUCT_CATEGORY_CODES = [
  "DIGITAL",
  "INTERIOR",
  "FOOD",
  "OFFICE",
  "GOODS",
  "LIFE",
  "FASHION",
  "BEAUTY",
  "ACCESSORY",
  "ELECTRONICS",
  "KITCHEN",
  "FURNITURE",
  "PET",
  "SPORTS",
  "HOBBY",
  "STATIONERY",
  "BOOK",
  "TOY",
  "BABY",
  "TRAVEL",
  "HEALTH",
  "AUTOMOTIVE",
  "GIFT",
  "CUSTOM",
  "ETC",
  "HOODIE",
  "TOP",
  "BOTTOM",
  "OUTER",
  "SHOES",
  "BAG",
] as const;

export type ProductCategoryCode = (typeof PRODUCT_CATEGORY_CODES)[number];

export const PRODUCT_TAG_CODES = [
  "DAILY",
  "FASHION",
  "HOODIE",
  "TOP",
  "BOTTOM",
  "OUTER",
  "SHOES",
  "BAG",
  "ACCESSORY",
  "DIGITAL",
  "INTERIOR",
  "GIFT",
  "LIMITED",
  "POPULAR",
  "NEW",
  "CUTE",
  "LOVELY",
  "COZY",
  "WARM",
  "CALM",
  "PEACEFUL",
  "REFRESHING",
  "BRIGHT",
  "CHEERFUL",
  "PLAYFUL",
  "FUNNY",
  "UNIQUE",
  "TRENDY",
  "HIP",
  "RETRO",
  "VINTAGE",
  "MODERN",
  "MINIMAL",
  "NATURAL",
  "DREAMY",
  "EMOTIONAL",
  "ROMANTIC",
  "ELEGANT",
  "LUXURIOUS",
  "CHIC",
  "COOL",
  "BOLD",
  "DYNAMIC",
  "ENERGETIC",
  "HUMOROUS",
] as const;

export type ProductTagCode = (typeof PRODUCT_TAG_CODES)[number];

export type ProductColorCode =
    | "DEFAULT"
    | "BLACK"
    | "WHITE"
    | "GRAY"
    | "BEIGE"
    | "BROWN"
    | "NAVY"
    | "BLUE"
    | "RED"
    | "PINK"
    | "GREEN"
    | "YELLOW"
    | "ORANGE"
    | "PURPLE";

export const PRODUCT_CLOTHING_SIZE_CODES = ["XS", "S", "M", "L", "XL", "XXL", "FREE"] as const;

// 신발 사이즈는 mm 단위로 230부터 300까지 5씩 증가한다.
export const PRODUCT_SHOE_SIZE_CODES = [
  "230", "235", "240", "245", "250", "255", "260", "265",
  "270", "275", "280", "285", "290", "295", "300",
] as const;

export type ProductSizeCode =
    | (typeof PRODUCT_CLOTHING_SIZE_CODES)[number]
    | (typeof PRODUCT_SHOE_SIZE_CODES)[number]
    | "ONE_SIZE" | "A4" | "A5" | "B5"
    | `WAIST_${number}_IN` | `RING_${number}` | `LENGTH_${number}_CM`
    | `DIMENSIONS_${string}_MM`;

export type ProductStatusCode =
    | "ACTIVE"
    | "ON_SALE"
    | "TEMPORARILY_SOLD_OUT"
    | "SALE_ENDED"
    | "SOLD_OUT"
    | "REVIEW_PENDING"
    | "REJECTED"
    | "COMING_SOON"
    | "DELETED";

export type ProductTypeCode =
    | "GENERAL"
    | "MEME_EMOJI"
    | "EMOJI"
    | "EMOJI_ITEM"
    | "ALL";

export type ProductKind =
    | "product"
    | "emoji"
    | "mememoji";

/**
 * 상품 태그는 최소 1개, 최대 3개까지만 허용한다.
 */
export type ProductTags =
    | readonly [ProductTagCode]
    | readonly [ProductTagCode, ProductTagCode]
    | readonly [ProductTagCode, ProductTagCode, ProductTagCode];

export type ProductSummary = {
  id: string;
  title: string;
  category: ProductCategoryCode;
  kind: ProductKind;
  tag: string;
  tags: readonly ProductTagCode[];
  price?: number | null;
  color: ProductColorCode;
  size: ProductSizeCode;
  status: ProductStatusCode;
  type: ProductTypeCode;
  imageLabel: string;
  coverImageUrl?: string;
  saleStartAt?: string | null;
  saleEndAt?: string | null;
  targetSaleStartAt?: string | null;
  targetSaleEndAt?: string | null;
  thumbnailImageKey?: string | null;
  imageKeyList?: string[];
};
