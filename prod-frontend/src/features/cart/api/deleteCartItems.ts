import { requestCartJson } from "./cartApiClient";

export async function deleteCartItems(idList: string[]): Promise<string[]> {
  const uniqueIds = [...new Set(idList)];
  for (let offset = 0; offset < uniqueIds.length; offset += 20) {
    await requestCartJson<void>("/v1/carts/items", {
      method: "DELETE",
      body: { itemIdList: uniqueIds.slice(offset, offset + 20) },
    });
  }

  return uniqueIds;
}
