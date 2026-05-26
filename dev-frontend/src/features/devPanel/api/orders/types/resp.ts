export type PrepareOrderResp = {
  status: number;
  data?: {
    id?: string;
    idempotencyKey: string;
    orderStatus: string;
    reservationExpiredAt: string | number;
    overwriteExisting: boolean;
  } | null;
};
