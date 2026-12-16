import { requestOrderJson } from "./orderApiClient";

export type ConfirmPaymentRequest = {
  orderId: string;
  providerCode: "TOSS";
  paymentKey: string;
  currency: "KRW";
};

export type ConfirmPaymentResponse = {
  paymentId: string;
  orderId: string;
  targetItemId: string;
  idempotencyKey: string;
  amount: number | string;
  currency: string;
  provider: string;
  providerStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  reservationStatus: string | null;
};

export function confirmPayment(accessToken: string, request: ConfirmPaymentRequest, idempotencyKey: string, burst = false) {
  return requestOrderJson<ConfirmPaymentResponse>(burst ? "/v2/payments/burst/confirm" : "/v2/payments/confirm", {
    body: request,
    headers: { Authorization: `Bearer ${accessToken}`, "Idempotency-Key": idempotencyKey },
    method: "POST",
  });
}
