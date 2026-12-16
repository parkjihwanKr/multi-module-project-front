export type RefundOrderRequest = {
  idempotencyKey: string;
  paymentKey: string;
  targetId: string;
  targetType: string;
  reason?: string;
  reasonCode?: string;
};

export type RefundOrderResult = {
  orderId: string;
  targetType: string;
  targetId: string;
  idempotencyKey: string;
  status: string;
  reviewPending?: boolean;
};
