import { requestOrderJson } from "./orderApiClient";

export type RefundOrderRequest = {
  idempotencyKey: string;
  paymentKey: string;
  productId: string;
  reason?: string;
  reasonCode?: string;
};

export async function refundOrder(orderId: string, request: RefundOrderRequest): Promise<void> {
  try {
    await requestOrderJson(`/v1/orders/${orderId}/refund`, {
      body: request,
      method: "PATCH",
    });
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, 180));
  }
}
