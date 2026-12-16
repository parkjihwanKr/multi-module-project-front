import type { PromotionDetail } from "../../promotions/api/getPromotion";
import type { PrepareOrderRequest } from "../api/prepareOrder";

export function timeSalePurchaseError(promotion: PromotionDetail, productId: string, now = Date.now()): string {
  if (promotion.type !== "TIME_SALE" || !["PRODUCT", "EMOJI", "MEME_EMOJI"].includes(promotion.targetType) || promotion.targetId !== productId
    || !promotion.timeSale || !["ACTIVE", "COMING_SOON"].includes(promotion.status)) {
    return "구매할 수 있는 타임세일 행사가 아닙니다.";
  }
  const start = Date.parse(promotion.startAt);
  const end = Date.parse(promotion.endAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return "행사 기간을 확인할 수 없습니다.";
  const startUtc = new Date(start).toISOString();
  const endUtc = new Date(end).toISOString();
  if (startUtc.slice(0, 10) !== endUtc.slice(0, 10) || startUtc.slice(11) !== "07:30:00.000Z"
    || endUtc.slice(11) !== "08:15:00.000Z") return "타임세일 기간은 한국 시간 16:30~17:15이어야 합니다.";
  if (now < start) return "타임세일은 행사 당일 16:30에 시작합니다.";
  if (now >= end) return "타임세일 판매가 종료되었습니다.";
  return "";
}

export function toBurstPrepareRequest(request: PrepareOrderRequest) {
  const [item] = request.items;
  if (request.items.length !== 1 || !["PRODUCT", "EMOJI", "MEME_EMOJI"].includes(item.targetType)
    || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > (item.targetType === "PRODUCT" ? 2 : 1)) {
    throw new Error("타임세일은 한 종류만 주문할 수 있으며 상품은 최대 2개, 디지털 아이템은 1개입니다.");
  }
  const { items: _items, ...shipping } = request;
  return { ...shipping, ...(item.targetType === "PRODUCT" ? { productId: item.targetId } : { emojiItemId: item.targetId }), targetType: item.targetType, unitPrice: item.unitPrice,
    quantity: item.quantity, targetItemColor: item.targetItemColor, targetItemSize: item.targetItemSize };
}
