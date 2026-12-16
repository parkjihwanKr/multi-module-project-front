import { requestOrderJson } from "./orderApiClient";

export type CancelOrderRequest = {
  idempotencyKey: string;
  reason?: string;
  reasonCode?: string;
  targetId: string;
  targetType: string;
};

export type CancelOrderResponse = {
  idempotencyKey: string;
  orderId: string;
  orderStatus: string;
  quantity: number;
  targetId: string;
  targetType: string;
};

export function cancelOrder(
  accessToken: string,
  orderId: string,
  request: CancelOrderRequest,
): Promise<CancelOrderResponse> {
  return requestOrderJson<CancelOrderResponse>(`/v1/orders/${encodeURIComponent(orderId)}/cancel`, {
    body: request,
    failureMessage: "주문 취소에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    idempotencyKey: request.idempotencyKey,
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
