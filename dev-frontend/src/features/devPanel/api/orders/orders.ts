// src/features/devPanel/api/orders.ts
import { ENDPOINTS, METHOD } from "../env";
import { callJSON } from "../core/callJson";
import { authHeaders } from "../core/authMemory";

export type OrderCreateInput = { productId: number; quantity: number };

export async function apiOrderCreate(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
    body: input,
  });
}
