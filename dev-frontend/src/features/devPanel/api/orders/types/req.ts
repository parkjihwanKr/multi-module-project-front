export type OrderCreateInput = {
  orderId: string;
  productId: string;
  paymentKey: string;
  amount: number;
  quantity: number;
  paymentMethod: string;
  paymentProvider: string;
  memo: string | null;
};