export type PrepareOrderResp = {
  status: number;
  data?: {
    id?: string;
    idempotentKey?: string;
    orderStatus?: string;
  } | null;
};
