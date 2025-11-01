// src/features/devPanel/api/payments.ts
import { ENDPOINTS, METHOD } from "../env";
import { callJSON } from "../core/callJson";
import { authHeaders } from "../core/authMemory";

export async function apiPaymentsMe() {
  return callJSON(`${ENDPOINTS.payments}`, {
    method: METHOD.get,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}
