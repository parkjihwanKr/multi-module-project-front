// src/features/devPanel/api/orders.ts
import {ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";

export type OrderCreateInput = {
  orderId: string;
  productId: string;
  paymentKey: string;
  amount: number;
  quantity: number;
  paymentMethod: string;
  paymentProvider: string;
  memo: string | null;
};

type PrepareOrderResp = {
  status: number;
  data?: {
    orderId?: string;
    idempotentKey?: string;  // 서버에서 내려주면 나중에 추가
  };
};

export async function apiPrepareOrder(productId: string): Promise<PrepareOrderResp> {
  return callJSON(`${ENDPOINTS.prepareOrders(productId)}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}

export async function apiCreateOrder(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
    body: input,
  });
}
