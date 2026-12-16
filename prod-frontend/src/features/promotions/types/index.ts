export type PromotionBanner = {
  id: string;
  title: string;
  description: string;
  href: string;
  imageSrc?: string;
  mobileImageSrc?: string;
  variant?: "primary" | "secondary";
};

export type PromotionBannerManifest = {
  generatedAt: string;
  promotions: Array<{
    id: string;
    status: string;
    imageKey: string;
    mobileImageKey?: string;
    title?: string;
    description?: string;
    startAt: string;
    endAt: string;
    sequence: number;
  }>;
};

export type GetPromotionResponse = {
  timeSale?: { unitPrice: string; stockAllocations: Array<{ color: string | null; size: string | null; quantity: number }> } | null;
  id: string;
  targetType: string;
  productId: string;
  targetName: string | null;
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

export type PromotionType = "CATEGORY_FEATURED" | "MAIN_BANNER" | "SEARCH_BOOST" | "TIME_SALE";

export type TimeSaleStockAllocation = { color: string | null; size: string | null; quantity: number };

export type RegisterPromotionRequest = {
  salesLimit?: string;
  timeSaleUnitPrice?: string;
  stockAllocations?: TimeSaleStockAllocation[];
  targetType: "PRODUCT" | "EMOJI" | "MEME_EMOJI";
  targetId: string;
  targetName: string;
  targetStatus: "ON_SALE" | "COMING_SOON";
  targetSaleStartAt: string;
  targetSaleEndAt: string;
  type: PromotionType;
  title?: string;
  description?: string;
  promotionFee: string;
  startAt: string;
  endAt: string;
  timeZone: string;
};

export type {
  GetPromotionPerformanceResponse,
  PromotionComparedPerformance,
  PromotionDailyPerformance,
  PromotionPeriodPerformance,
} from "../results/types/promotionPerformance";
