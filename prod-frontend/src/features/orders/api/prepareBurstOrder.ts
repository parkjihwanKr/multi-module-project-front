import { requestOrderJson } from "./orderApiClient";
import type { PrepareOrderRequest, PrepareOrderResponse, QueuedProductOrderStatus } from "./prepareOrder";
import { toBurstPrepareRequest } from "../utils/timeSaleCheckout";

function burstPreparePath(blueGreenBaseUrl?: string) {
  if (!blueGreenBaseUrl) return "/v2/orders/burst/prepare";
  return new URL("burst/prepare", blueGreenBaseUrl.replace(/\/+$/, "") + "/").href;
}

export function prepareBurstOrder(
  accessToken: string, request: PrepareOrderRequest, idempotencyKey: string, blueGreenBaseUrl?: string,
) {
  return requestOrderJson<QueuedProductOrderStatus | PrepareOrderResponse>(burstPreparePath(blueGreenBaseUrl), {
    body: toBurstPrepareRequest(request), headers: { Authorization: `Bearer ${accessToken}` },
    idempotencyKey, method: "POST", showSuccess: false,
    failureMessage: "타임세일 주문을 접수하지 못했습니다. 같은 요청으로 다시 시도해 주세요.",
  });
}

export function getQueuedBurstOrderStatus(accessToken: string, requestId: string, blueGreenBaseUrl?: string) {
  return requestOrderJson<QueuedProductOrderStatus>(`${burstPreparePath(blueGreenBaseUrl)}/queue/${encodeURIComponent(requestId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` }, showSuccess: false, suppressErrorModal: true,
    failureMessage: "타임세일 주문 접수 상태를 확인하지 못했습니다.",
  });
}
