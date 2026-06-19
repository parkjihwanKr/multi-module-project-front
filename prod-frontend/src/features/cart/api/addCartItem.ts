import type { ProductSummary } from "../../products/types";
import type { CartApiItem, CartItem, CreateCartItemRequest } from "../types";
import { requestCartJson, toCartItem } from "./cartApiClient";
import { mockCartItems } from "./getCartItems";

type CartProductSummary = Pick<ProductSummary, "id" | "title" | "kind">;

function toCartItemType(kind: ProductSummary["kind"]): CreateCartItemRequest["itemType"] {
  if (kind === "emoji") return "EMOJI";
  if (kind === "mememoji") return "MEME-EMOJI";
  return "PRODUCT";
}

export async function addCartItem(product: CartProductSummary, quantity = 1): Promise<CartItem> {
  try {
    const response = await requestCartJson<CartApiItem>("/v1/carts/items", {
      method: "POST",
      body: {
        itemType: toCartItemType(product.kind),
        itemId: product.id,
        quantity,
      } satisfies CreateCartItemRequest,
    });

    return toCartItem(response);
  } catch {
    return addMockCartItem(product, quantity);
  }
}

function addMockCartItem(product: CartProductSummary, quantity: number): CartItem {
  const existingItem = mockCartItems.find((item) => item.productId === product.id);

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.updatedAt = new Date().toISOString();
    return existingItem;
  }

  const response: CartItem = {
    id: `cart-${Date.now()}`,
    productId: product.id,
    name: product.title,
    option: product.kind === "product" ? "기본 옵션" : product.kind === "emoji" ? "EMOJI" : "MEME-EMOJI",
    quantity,
    price: 12900,
    updatedAt: new Date().toISOString(),
  };

  mockCartItems.unshift(response);
  return response;
}
