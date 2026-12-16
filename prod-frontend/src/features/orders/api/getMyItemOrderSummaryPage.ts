import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { OrderStatus } from "../types/orderStatus";

export type MyItemOrderSummary = {
  id: string;
  targetType: string;
  targetId: string;
  quantity: number;
  itemOwnerNickname: string | null;
  orderStatus: OrderStatus;
  totalPrice: string;
  createdAt: string;
  itemCoverImageKey: string | null;
};

export type MyItemOrderSummaryPage = {
  items: MyItemOrderSummary[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type GetMyItemOrderSummaryPageRequest = {
  cursor?: string | null;
  size?: number;
  status?: OrderStatus | "";
  type?: "ALL" | "PRODUCT" | "EMOJI_ITEM" | "EMOJI" | "MEME_EMOJI";
};

export async function getMyItemOrderSummaryPage(
  accessToken: string,
  request: GetMyItemOrderSummaryPageRequest,
): Promise<MyItemOrderSummaryPage> {
  const url = new URL("/v1/orders/summarized", API_GATEWAY);
  url.searchParams.set("size", String(request.size ?? 10));
  if (request.cursor) url.searchParams.set("cursor", request.cursor);
  if (request.status) url.searchParams.set("status", request.status);
  if (request.type) url.searchParams.set("type", request.type);

  const response = await fetch(url, {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  return readStandardResponse<MyItemOrderSummaryPage>(response, "Get my item order summary page");
}
