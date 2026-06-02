import type { CartItem } from "../types";
import { mockCartItems } from "./getCartItems";

export async function patchCartItemQuantity(itemId: string, quantity: number): Promise<CartItem> {
  const nextQuantity = Math.max(1, quantity);
  const item = mockCartItems.find((cartItem) => cartItem.id === itemId);

  if (!item) {
    throw new Error("장바구니 아이템을 찾을 수 없습니다.");
  }

  item.quantity = nextQuantity;
  item.updatedAt = new Date().toISOString();

  return Promise.resolve({ ...item });
}

// import type { CartItem } from "../types";
// import { mockCartItems } from "./getCartItems";
//
// export async function patchCartItemQuantity(itemId: string, quantity: number): Promise<CartItem> {
//   const nextQuantity = Math.max(1, quantity);
//   const item = mockCartItems.find((cartItem) => cartItem.id === itemId);
//
//   if (!item) {
//     throw new Error("장바구니 아이템을 찾을 수 없습니다.");
//   }
//
//   item.quantity = nextQuantity;
//   item.updatedAt = new Date().toISOString();
//
//   return Promise.resolve({ ...item });
// }

