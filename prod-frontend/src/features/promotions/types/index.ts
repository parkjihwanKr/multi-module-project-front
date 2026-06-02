export type PromotionBanner = {
  id: string;
  title: string;
  description: string;
  href: string;
  variant?: "primary" | "secondary";
};

export type GetPromotionResponse = {
  id: string;
  productId: string;
  userSub: string;
  type: string;
  status: string;
  previousStatus: string | null;
  cancelReason: string | null;
  title: string;
  description: string;
  promotionFee: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type PromotionType = "CATEGORY_FEATURED" | "MAIN_BANNER" | "SEARCH_BOOST";

export type RegisterPromotionRequest = {
  productId: string;
  type: PromotionType;
  title?: string;
  description?: string;
  promotionFee: string;
  startAt: string;
  endAt: string;
};
