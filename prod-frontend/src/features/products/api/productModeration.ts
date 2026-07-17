import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export async function softDeleteProduct(accessToken: string, productId: string) {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}/soft-delete`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) throw new Error("Product delete request failed");
}

export type ProductReviewDecision = "approve" | "reject";

export async function reviewProduct(accessToken: string, productId: string, decision: ProductReviewDecision) {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}/${decision}`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });

  return readStandardResponse<{ id: string; status: string; message: string }>(response, "Product review request");
}
