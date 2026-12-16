import { refundOrder } from "../../../orders/refund/api/refundOrder";

type RefundPromotionOrderRequest = {
  orderId: string;
  promotionId: string;
  paymentKey: string;
  reasonCode: string;
};

/**
 * 프로모션 환불은 프로모션 상태를 직접 변경하지 않는다.
 * PROMOTION_REGISTRATION 주문의 환불 흐름(RefundOrderHandler)을 사용한다.
 */
export async function refundPromotion(
  request: RefundPromotionOrderRequest,
): Promise<void> {
  await refundOrder(request.orderId, {
    idempotencyKey: crypto.randomUUID(),
    paymentKey: request.paymentKey,
    reasonCode: request.reasonCode,
    targetId: request.promotionId,
    targetType: "PROMOTION_REGISTRATION",
  });
}
