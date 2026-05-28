import type { ProductSummary } from "../../products/types";
import type { CartItem } from "../types";
import { cartItems } from "./getCartItems";

export async function addCartItem(product: ProductSummary): Promise<CartItem> {
  const existingItem = cartItems.find((item) => item.name === product.title);

  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.updatedAt = new Date().toISOString();
    return Promise.resolve(existingItem);
  }

  const response = await Promise.resolve<CartItem>({
    id: Date.now(),
    productId: product.id,
    name: product.title,
    option: "기본 옵션",
    quantity: 1,
    price: 12900,
    updatedAt: new Date().toISOString(),
  });

  cartItems.unshift(response);

  return response;
}
