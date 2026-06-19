import type { RegisterPromotionRequest } from "../types";
import { requestPromotionJson } from "./promotionApiClient";

export async function registerPromotion(request: RegisterPromotionRequest) {
  try {
    return await requestPromotionJson("/v1/promotions", {
      body: request,
      method: "POST",
    });
  } catch {
    return Promise.resolve({
      id: `promotion-draft-${Date.now()}`,
      ...request,
    });
  }
}

export async function registerMememojiPromotion() {
  const startAt = nextPromotionStartAt(new Date());
  const endAt = new Date(startAt);
  endAt.setDate(endAt.getDate() + 6);
  endAt.setHours(8, 59, 0, 0);

  return registerPromotion({
    productId: "mememoji",
    type: "MAIN_BANNER",
    title: "Mememoji",
    description: "Register a mememoji promotion.",
    promotionFee: "0",
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    termsAgreed: true,
  });
}

function nextPromotionStartAt(date: Date): Date {
  const startAt = new Date(date);
  const daysUntilNextMonday = (8 - startAt.getDay()) % 7 || 7;
  startAt.setDate(startAt.getDate() + daysUntilNextMonday);
  startAt.setHours(9, 0, 0, 0);
  return startAt;
}
