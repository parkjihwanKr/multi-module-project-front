import { getActiveCartSummaryPage } from "./getActiveCartSummaryPage";
import type { CartItem } from "../types";

export function getCartItems(): Promise<CartItem[]> {
  return getActiveCartSummaryPage();
}
