import { requestOrderJson } from "./orderApiClient";

export type ConfirmPaymentRequest = {
  targetType: string;
  targetId: string;
  targetItemId: string;
  providerCode: "TOSS";
  paymentKey: string;
  amount: string;
  quantity: number;
  currency: "KRW";
};

export type ConfirmPaymentResponse = {
  paymentId: string;
  targetType: string;
  targetId: string;
  targetItemId: string;
  idempotencyKey: string;
  amount: number | string;
  currency: string;
  provider: string;
  providerPaymentKey: string;
  providerStatus: string;
  paymentMethod: string;
  approvedAt: string;
  rawReceipt: string;
  paymentStatus: string;
};

export function confirmPayment(accessToken: string, request: ConfirmPaymentRequest, idempotencyKey: string) {
  return requestOrderJson<ConfirmPaymentResponse>("/v1/payments/confirm", {
    body: request,
    headers: { Authorization: `Bearer ${accessToken}`, "Idempotency-Key": idempotencyKey },
    method: "POST",
  });
}
