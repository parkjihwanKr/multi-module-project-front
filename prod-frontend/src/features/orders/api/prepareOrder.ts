import { requestOrderJson } from "./orderApiClient";

export type PrepareOrderItem = {
  cartItemId?: string;
  targetItemColor?: string;
  targetItemSize?: string;
  targetId: string;
  targetType: "PRODUCT" | "EMOJI" | "MEME_EMOJI";
  unitPrice: string;
  quantity: number;
};

export type PrepareOrderRequest = {
  promotionId?: string;
  items: PrepareOrderItem[];
  useProfileShippingInfo: boolean;
  recipientName?: string;
  recipientPhoneNumber?: string;
  recipientAddress?: string;
  shippingMemo?: string;
};

export type PrepareOrderResponse = {
  orderId: string;
  idempotencyKey: string;
  totalPrice: string;
  status: string;
  items: (PrepareOrderItem & { totalPrice: string })[];
};

export type QueuedProductOrderStatus = {
  requestId: string;
  status: "SUBMITTING" | "QUEUED" | "SUCCEEDED" | "FAILED" | "PUBLISH_FAILED";
  orderId: string | null;
  errorCode: string | null;
};

export function isQueuedProductOrderStatus(
  response: PrepareOrderResponse | QueuedProductOrderStatus,
): response is QueuedProductOrderStatus {
  return "requestId" in response;
}

export function prepareOrder(
  accessToken: string,
  request: PrepareOrderRequest,
  idempotencyKey: string,
) {
  return requestOrderJson<PrepareOrderResponse | QueuedProductOrderStatus>("/v2/orders/prepare", {
    body: request,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    idempotencyKey,
    method: "POST",
    failureMessage: "주문 준비에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    showSuccess: false,
  });
}

export function getQueuedProductOrderStatus(accessToken: string, requestId: string) {
  return requestOrderJson<QueuedProductOrderStatus>(
    `/v2/orders/prepare/queue/${encodeURIComponent(requestId)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      failureMessage: "주문 접수 상태를 확인하지 못했습니다. 다시 조회해 주세요.",
      showSuccess: false,
      suppressErrorModal: true,
    },
  );
}
