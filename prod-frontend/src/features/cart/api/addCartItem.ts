import type { ProductSummary } from "../../products/types";
import { showStandardResponseError } from "../../../components/StandardResponseErrorModal";
import type { CartApiItem, CartItem, CreateCartItemRequest } from "../types";
import { requestCartJson, toCartItem } from "./cartApiClient";

type CartProductSummary = Pick<ProductSummary, "id" | "title" | "kind">;

export function toCartItemType(kind: ProductSummary["kind"]): CreateCartItemRequest["itemType"] {
  if (kind === "emoji") return "EMOJI";
  if (kind === "mememoji") return "MEME-EMOJI";
  return "PRODUCT";
}

export async function addCartItem(product: CartProductSummary): Promise<CartItem> {
  try {
    const response = await requestCartJson<CartApiItem>("/v1/carts/items", {
      method: "POST",
      body: {
        itemType: toCartItemType(product.kind),
        itemId: product.id,
      } satisfies CreateCartItemRequest,
    });

    return toCartItem(response);
  } catch (error) {
    if (error instanceof TypeError) {
      showStandardResponseError({
        code: null,
        message: "장바구니 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        status: 500,
      });
    }
    throw error;
  }
}
