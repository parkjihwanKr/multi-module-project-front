// src/features/devPanel/api/orders.ts
import {ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {OrderCreateInput, PrepareOrderInput} from "./types/req.ts";
import {PrepareOrderResp} from "./types/resp.ts";

export async function apiPrepareOrder(
    input: PrepareOrderInput,
): Promise<PrepareOrderResp> {
  const { productId, overwriteExisting, price, quantity } = input;

  const raw: any = await callJSON(
      ENDPOINTS.prepareOrdersOverwrite(
          productId, overwriteExisting, price, quantity,),
      {
        method: METHOD.post,
        credentials: "omit",
        headers: { ...authHeaders() },
      },
  );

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
