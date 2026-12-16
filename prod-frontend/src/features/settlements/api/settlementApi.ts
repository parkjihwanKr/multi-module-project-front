import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type SettlementPolicy = {
  version: string;
  ratePercent: number;
  effectiveAt: string;
  accepted: boolean;
  documentUrl: string;
};

export type SettlementEntry = {
  sk: string;
  orderId: string;
  productId: string;
  saleAmount: string;
  commission: string;
  sellerProceeds: string;
  payoutStatus: string;
};

export type SettlementPageResult = {
  items: SettlementEntry[];
  summary: { saleAmount?: string; commission?: string; pendingAmount?: string; paidAmount?: string };
  nextCursor: string;
};

export async function settlementRequest<T>(token: string, route: string, body?: object): Promise<T> {
  const response = await fetch(new URL(`/v1/orders/${route}`, API_GATEWAY), {
    method: body ? "POST" : "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return readStandardResponse<T>(response, "Settlement");
}
