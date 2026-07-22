import { requestOrderJson } from "./orderApiClient";

export type PrepareOrderRequest = {
  targetId: string;
  targetType: string;
  price: string;
  quantity: number;
  overwriteExisting: boolean;
  useProfileShippingInfo: boolean;
  recipientName?: string;
  recipientPhoneNumber?: string;
  recipientAddress?: string;
  shippingMemo?: string;
};

export type PrepareOrderResponse = {
  orderId: string;
  targetId: string;
  targetType: string;
  quantity: number;
  totalPrice: number | string;
  status: string;
  idempotencyKey: string;
};

export function prepareOrder(
  accessToken: string,
  request: PrepareOrderRequest,
  idempotencyKey: string,
) {
  return requestOrderJson<PrepareOrderResponse>("/v1/orders/prepare", {
    body: request,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Idempotency-Key": idempotencyKey,
    },
    method: "POST",
  });
}
