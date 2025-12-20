// 테스트
export type PrepareOrderInput = {
  productId:string;
  overwriteExisting:string;
  price:string;
  quantity:string;
};

export type OrderCreateInput = {
  orderId: string;
  productId: string;
  paymentKey: string;
  amount: number;
  quantity: number;
  paymentMethod: string;
  paymentProvider: string;
  idempotencyKey: string;
  memo: string | null;
};