import { requestCartJson, toCartItem } from "./cartApiClient";
import type { CartApiItem, CartItem, CartPageResult } from "../types";

export async function getActiveCartSummaryPage(): Promise<CartItem[]> {
  const items: CartItem[] = [];
  let cursor: string | null = null;

  do {
    const page: CartPageResult<CartApiItem> = await requestCartJson("/v1/carts/summary", {
      searchParams: { status: "ACTIVE", size: 20, cursor },
    });
    items.push(...page.items.map(toCartItem));
    cursor = page.hasMore ? page.nextCursor : null;
  } while (cursor);

  return items;
}
