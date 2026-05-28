import { cartItems } from "./getCartItems";

export async function deleteCartItems(idList: number[]): Promise<number[]> {
  const deleteTargets = new Set(idList);

  for (let index = cartItems.length - 1; index >= 0; index -= 1) {
    if (deleteTargets.has(cartItems[index].id)) {
      cartItems.splice(index, 1);
    }
  }

  return idList;
}
