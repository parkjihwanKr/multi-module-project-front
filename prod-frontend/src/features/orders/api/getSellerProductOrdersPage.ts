import { getMyItemOrderSummaryPage, type MyItemOrderSummaryPage } from "./getMyItemOrderSummaryPage";

export function getSellerProductOrdersPage(accessToken: string, request: { cursor?: string | null; size?: number }) : Promise<MyItemOrderSummaryPage> {
  return getMyItemOrderSummaryPage(accessToken, { ...request, type: "ALL" });
}
