export type PrepareOrderResp = {
  status: number;
  data?: {
    orderId?: string;
    idempotentKey?: string;
  } | null;
};
