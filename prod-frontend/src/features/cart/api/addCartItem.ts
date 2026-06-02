import type { ProductSummary } from "../../products/types";
import type { CartItem } from "../types";
import { mockCartItems } from "./getCartItems";

export async function addCartItem(product: ProductSummary): Promise<CartItem> {
  const existingItem = mockCartItems.find((item) => item.productId === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.updatedAt = new Date().toISOString();
    return Promise.resolve(existingItem);
  }

  const response: CartItem = {
    id: `cart-${Date.now()}`,
    productId: product.id,
    name: product.title,
    option: product.kind === "product" ? "기본 옵션" : product.kind === "emoji" ? "EMOJI" : "MEME-EMOJI",
    quantity: 1,
    price: 12900,
    updatedAt: new Date().toISOString(),
  };

  mockCartItems.unshift(response);

  return Promise.resolve(response);
}
