import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";

export type ProductNameAvailabilityResponse = {
  message: string;
};

export async function checkProductNameAvailability(
  accessToken: string,
  productName: string,
): Promise<ProductNameAvailabilityResponse> {
  const url = new URL("/v1/products/name/duplicate", API_GATEWAY);
  url.searchParams.set("productName", productName);

  const response = await fetch(url, {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new HttpError(`Check product name availability failed: ${response.status} ${response.statusText}`, response.status);
  }

  const text = await response.text();
  return { message: toMessage(text) };
}

function toMessage(text: string) {
  if (!text) {
    return "해당 상품명을 사용할 수 있습니다.";
  }

  try {
    const parsed = JSON.parse(text) as unknown;
    if (typeof parsed === "string") {
      return parsed;
    }

    if (parsed && typeof parsed === "object" && "data" in parsed) {
      const data = (parsed as { data?: unknown }).data;
      return typeof data === "string" ? data : "해당 상품명을 사용할 수 있습니다.";
    }
  } catch {
    return text;
  }

  return "해당 상품명을 사용할 수 있습니다.";
}
