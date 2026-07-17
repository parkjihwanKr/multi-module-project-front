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
] as const;

export type ProductCategoryCode = (typeof PRODUCT_CATEGORY_CODES)[number];

export const PRODUCT_TAG_CODES = [
  "DAILY",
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

export type ProductSizeCode =
    | "S"
    | "M"
    | "L"
    | "XL"
    | "XXL";

export type ProductStatusCode =
    | "ACTIVE"
    | "ON_SALE"
    | "SOLD_OUT"
    | "REVIEW_PENDING"
    | "REJECTED"
    | "COMING_SOON"
    | "DELETED";

export type ProductTypeCode =
    | "GENERAL"
    | "MEME_EMOJI"
    | "EMOJI"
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
  tags: ProductTags;
  color: ProductColorCode;
  size: ProductSizeCode;
  status: ProductStatusCode;
  type: ProductTypeCode;
  imageLabel: string;
  coverImageUrl?: string;
};
