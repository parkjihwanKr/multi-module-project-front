import { useEffect, useRef, useState } from "react";
import { getOrder, type OrderDetail } from "../../api/getOrder";
import { useAuth } from "../../../auth/hooks/useAuth";
import type { RefundPageProps } from "../../../refund/types/refundPage";
import { refundOrder } from "../api/refundOrder";

export function useOrderRefund(orderId: string | undefined): { data: RefundPageProps | null; loadFailed: boolean } {
  const { authorize } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const refundKey = useRef<{ orderId: string; key: string } | null>(null);
  useEffect(() => {
    if (!orderId) return;
    let active = true;
    setLoadFailed(false);
    void authorize((token) => getOrder(token, orderId))
      .then((result) => { if (active) setOrder(result); })
      .catch(() => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, [authorize, orderId]);
  if (!orderId || order?.id !== orderId) return { data: null, loadFailed };

  const paymentKey = `payment-${orderId}`;
  const { targetType, orderStatus: status } = order;
  const targetId = targetType === "ORDER" ? orderId : order.targetId;
  const itemName = order.itemName ?? "상품";
  return { loadFailed, data: {
    amount: order.totalPrice,
    existingReview: order.refundReviewPending,
    returnShippingCost: order.returnShippingCost,
    approvedRefundAmount: order.approvedRefundAmount,
    canRequestRefund: ["PAID", "SHIPPING", "COMPLETED"].includes(status),
    requiresReturnReview: status === "SHIPPING" || status === "COMPLETED",
    backPath: "/orders/products",
    breadcrumb: "주문 > 구매 상품 > 환불",
    paymentKey,
    status,
    submitErrorMessage: "환불 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    targetId: orderId,
    targetLabel: "주문",
    targetName: itemName,
    targetTypeLabel: targetType,
    title: "상품 환불",
    onRefund: async (reasonCode, reason) => {
      if (refundKey.current?.orderId !== orderId) refundKey.current = { orderId, key: crypto.randomUUID() };
      const idempotencyKey = refundKey.current.key;
      return authorize(() => refundOrder(orderId, { idempotencyKey, paymentKey, targetId, targetType, reason: reason || undefined, reasonCode }));
    },
  } };
}
