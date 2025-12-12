// src/features/devPanel/api/orders.ts
import {ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {OrderCreateInput} from "./types/req.ts";
import {PrepareOrderResp} from "./types/resp.ts";

export async function apiPrepareOrder(productId: string): Promise<PrepareOrderResp> {
  const raw: any = await callJSON(`${ENDPOINTS.prepareOrders(productId)}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
  });

  return {
    status: raw.status,
    data: raw.data?.data ?? null,
  };
}

export async function apiCreateOrder(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
    body: input,
  });
}
