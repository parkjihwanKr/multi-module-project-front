import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { CartApiItem, CartItem } from "../types";
import { toPublicProductImageUrl } from "../../products/utils/productImage";

type RequestJsonOptions = {
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  searchParams?: Record<string, string | number | null | undefined>;
};

export async function requestCartJson<T>(
  path: string,
  { body, method = "GET", searchParams }: RequestJsonOptions = {},
): Promise<T> {
  const url = new URL(path, API_GATEWAY);

  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, {
    method,
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (response.status === 204) return undefined as T;
  return readStandardResponse<T>(response, "Cart API request", { showSuccess: method !== "GET" });
}

export function toCartItem(item: CartApiItem): CartItem {
  const title = typeof item.title === "string" ? item.title.trim() : "";
  return {
    id: item.id,
    productId: item.itemId,
    name: title || "상품명 없음",
    option: item.itemType,
    quantity: 1,
    price: Number(item.unitPrice),
    imageUrl: toPublicProductImageUrl(item.thumbnailImageKey),
    updatedAt: item.updatedAt,
  };
}
