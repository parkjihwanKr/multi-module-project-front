import { requestPromotionJson } from "./promotionApiClient";

export type PromotionDetail = {
  timeSale?: { unitPrice: string; stockAllocations: Array<{ color: string | null; size: string | null; quantity: number }> } | null;
  id: string;
  targetType: string;
  targetId: string;
  targetName?: string | null;
  type: string;
  status: string;
  title?: string | null;
  description?: string | null;
  promotionFee: string;
  startAt: string;
  endAt: string;
  createdAt?: string | null;
  imageRef?: PromotionImageRef | null;
  mobileImageRef?: PromotionImageRef | null;
};

export type PromotionImageRef = {
  fileId: string;
  bucket?: string | null;
  fileKey: string;
  contentType?: string | null;
  size?: number | null;
  primary: boolean;
  status?: string | null;
  rejectReason?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export function getPromotion(promotionId: string): Promise<PromotionDetail> {
  return requestPromotionJson<PromotionDetail>(`/v1/promotions/${encodeURIComponent(promotionId)}`);
}
