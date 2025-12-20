// src/features/devPanel/api/orders.ts
import {ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {OrderCreateInput} from "./types/req.ts";
import {PrepareOrderResp} from "./types/resp.ts";

export async function apiPrepareOrder(
    productId: string,
    options?: { overwriteExisting?: boolean },
): Promise<PrepareOrderResp> {
  const overwrite = options?.overwriteExisting ? "true" : "false";
  let status;
  let data;
  if (overwrite == "false")  {
    const raw: any = await callJSON(`${ENDPOINTS.prepareOrders(productId)}`, {
      method: METHOD.post,
      credentials: "omit",
      headers: { ...authHeaders() },
    });
    status = raw.status;
    data = raw.data?.data ?? null;
  } else if (overwrite == "true") {
    const raw: any = await callJSON(`${ENDPOINTS.prepareOrdersOverwrite(productId, overwrite)}`, {
      method: METHOD.post,
      credentials: "omit",
      headers: { ...authHeaders() },
    });
    status = raw.status;
    data = raw.data?.data ?? null;
  }

  return {
    status: status,
    data: data,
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
