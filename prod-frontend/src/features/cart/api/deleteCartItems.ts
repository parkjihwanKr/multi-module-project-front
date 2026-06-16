import { requestCartJson } from "./cartApiClient";
import { mockCartItems } from "./getCartItems";

export async function deleteCartItems(idList: string[]): Promise<string[]> {
  try {
    await requestCartJson<void>("/v1/carts/items", {
      method: "DELETE",
      body: { itemIdList: idList },
    });
  } catch {
    // UI 작업 중에는 backend 연결 실패 시에도 목업 장바구니에서 삭제되도록 유지합니다.
  }

  const deleteTargets = new Set(idList);

  for (let index = mockCartItems.length - 1; index >= 0; index -= 1) {
    if (deleteTargets.has(mockCartItems[index].id)) {
      mockCartItems.splice(index, 1);
    }
  }

  return idList;
}
