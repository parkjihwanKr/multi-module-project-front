import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export async function confirmProductOrderReceipt(orderId: string, idempotencyKey: string): Promise<void> {
  const response = await fetch(`${API_GATEWAY}/v1/orders/${encodeURIComponent(orderId)}/receipt`, {
    method: "PATCH", credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", "Idempotency-Key": idempotencyKey },
  });
  await readStandardResponse(response, "Confirm product order receipt");
}
