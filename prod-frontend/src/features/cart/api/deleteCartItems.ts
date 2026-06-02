import { mockCartItems } from "./getCartItems";

export async function deleteCartItems(idList: string[]): Promise<string[]> {
  const deleteTargets = new Set(idList);

  for (let index = mockCartItems.length - 1; index >= 0; index -= 1) {
    if (deleteTargets.has(mockCartItems[index].id)) {
      mockCartItems.splice(index, 1);
    }
  }

  return Promise.resolve(idList);
}
