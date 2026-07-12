import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { CartApiItem, CartItem } from "../types";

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

  return readStandardResponse<T>(response, "Cart API request");
}

export function toCartItem(item: CartApiItem): CartItem {
  return {
    id: item.id,
    productId: item.itemId,
    name: item.title,
    option: item.itemType,
    quantity: item.quantity,
    price: Number(item.unitPrice),
    updatedAt: item.updatedAt,
  };
}
