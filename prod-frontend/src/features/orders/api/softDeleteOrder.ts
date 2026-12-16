import { requestOrderJson } from "./orderApiClient";

/** SoftDeleteOrderHandler: PATCH /v1/orders/{id}/soft-delete */
export function softDeleteOrder(orderId: string): Promise<void> {
  return requestOrderJson<void>(`/v1/orders/${encodeURIComponent(orderId)}/soft-delete`, {
    failureMessage: "주문 삭제에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    method: "PATCH",
  });
}
