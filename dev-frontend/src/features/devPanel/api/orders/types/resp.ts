export type PrepareOrderResp = {
  status: number;
  data?: {
    id?: string;
    idempotencyKey?: string;
    orderStatus?: string;
  } | null;
};
