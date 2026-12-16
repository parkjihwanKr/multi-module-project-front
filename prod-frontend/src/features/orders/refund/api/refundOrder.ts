import { requestOrderJson } from "../../api/orderApiClient";
import type { RefundOrderRequest, RefundOrderResult } from "../types/refundOrder";

export function refundOrder(
  orderId: string,
  request: RefundOrderRequest,
): Promise<RefundOrderResult> {
  return requestOrderJson<RefundOrderResult>(`/v1/orders/${encodeURIComponent(orderId)}/refund`, {
    body: request,
    failureMessage: "환불 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    idempotencyKey: request.idempotencyKey,
    method: "PATCH",
  });
}
