import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { OrderStatus } from "../types/orderStatus";

export type OrderDetail = {
  cancelReason: string | null;
  cancelledAt: string | null;
  createdAt: string;
  id: string;
  idempotencyKey: string;
  itemCoverImageKey: string | null;
  itemDescription: string | null;
  itemName: string | null;
  itemOwnerNickname: string | null;
  orderStatus: OrderStatus;
  refundReviewPending?: boolean;
  returnShippingCost?: number;
  approvedRefundAmount?: number;
  paidAt: string | null;
  quantity: number;
  recipientAddress: string | null;
  recipientName: string | null;
  recipientPhoneNumber: string | null;
  shippingMemo: string | null;
  targetId: string;
  targetType: string;
  items?: Array<{ targetType: string; targetId: string }>;
  totalPrice: string;
};

export async function getOrder(accessToken: string, orderId: string): Promise<OrderDetail> {
  const response = await fetch(new URL(`/v1/orders/${encodeURIComponent(orderId)}`, API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  return readStandardResponse<OrderDetail>(response, "Get order");
}
