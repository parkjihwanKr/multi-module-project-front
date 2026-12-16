import { useEffect, useState } from "react";
import { useAuth } from "../../../auth/hooks/useAuth";
import {
  getMyOrderSummaryPage,
  type MyOrderSummary,
} from "../../../orders/api/getMyOrderSummaryPage";
import { getMyPromotions } from "../../api/getMyPromotions";
import { refundPromotion } from "../api/refundPromotion";
import { promotionRefundTypeLabels } from "../constants/promotionRefund";
import type { PromotionRefundTarget } from "../types/promotionRefund";
import type { RefundPageProps } from "../../../refund/types/refundPage";

export function usePromotionRefund(promotionId: string | undefined) {
  const { authorize } = useAuth();
  const [promotion, setPromotion] = useState<PromotionRefundTarget | null>(null);
  const [order, setOrder] = useState<MyOrderSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getMyPromotions(),
      findPromotionOrder(authorize, promotionId),
    ])
      .then(([items, promotionOrder]) => {
        if (!active) return;
        setPromotion(items.find((item) => item.id === promotionId) ?? null);
        setOrder(promotionOrder);
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [promotionId]);

  if (!promotion || !promotionId || !order) {
    return { isLoading, refundPageProps: null as RefundPageProps | null };
  }
  return {
    isLoading,
    refundPageProps: {
      amount: promotion.promotionFee,
      backPath: "/promotions/my",
      breadcrumb: "프로모션 > 나의 프로모션 > 환불",
      paymentKey: `payment-${order.id}`,
      status: order.orderStatus,
      submitErrorMessage: "프로모션 환불 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      targetId: promotion.id,
      targetLabel: "프로모션",
      targetName: promotion.title,
      targetTypeLabel: promotionRefundTypeLabels[promotion.type] ?? promotion.type,
      title: "프로모션 환불",
      onRefund: (reasonCode) => refundPromotion({
        orderId: order.id,
        paymentKey: `payment-${order.id}`,
        promotionId,
        reasonCode,
      }),
    } satisfies RefundPageProps,
  };
}

async function findPromotionOrder(
  authorize: ReturnType<typeof useAuth>["authorize"],
  promotionId: string | undefined,
): Promise<MyOrderSummary | null> {
  if (!promotionId) return null;

  let cursor: string | null = null;
  do {
    const page = await authorize((accessToken) => getMyOrderSummaryPage(accessToken, {
      cursor,
      size: 50,
      type: "PROMOTION_REGISTRATION",
    }));
    const order = page.items.find((item) => item.targetId === promotionId);
    if (order) return order;
    cursor = page.hasMore ? page.nextCursor : null;
  } while (cursor);

  return null;
}
