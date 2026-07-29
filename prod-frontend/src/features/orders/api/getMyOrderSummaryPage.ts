import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { OrderStatus } from "../types/orderStatus";

export type MyOrderSummary = {
  id: string;
  targetType: string;
  targetId: string;
  itemName: string | null;
  quantity: number;
  itemOwnerNickname: string | null;
  orderStatus: OrderStatus;
  totalPrice: number | string;
  createdAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  paymentProvider: string | null;
  paymentMethod: string | null;
  itemCoverImageKey: string | null;
};

export type MyOrderSummaryPage = {
  items: MyOrderSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};

type GetMyOrderSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  status?: OrderStatus | "";
  type?: string;
};

export async function getMyOrderSummaryPage(accessToken: string, request: GetMyOrderSummaryPageRequest): Promise<MyOrderSummaryPage> {
  const url = new URL("/v1/orders/me", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 20));
  if (request.cursor) url.searchParams.set("cursor", request.cursor);
  if (request.status) url.searchParams.set("status", request.status);
  if (request.type) url.searchParams.set("type", request.type);

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  return readStandardResponse<MyOrderSummaryPage>(response, "Get my order summary page");
}
