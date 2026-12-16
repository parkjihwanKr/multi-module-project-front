import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { ProductSummary } from "../types";

export function catalogIdForProduct(product: Pick<ProductSummary, "id" | "kind">) {
  const sourceType = product.kind === "emoji" ? "EMOJI" : product.kind === "mememoji" ? "MEME_EMOJI" : "PRODUCT";
  return `${sourceType}#${product.id}`;
}

export async function markCatalogPolicyViolation(accessToken: string, product: ProductSummary) {
  const id = catalogIdForProduct(product);
  const response = await fetch(new URL(`/v1/commerce-catalogs/${encodeURIComponent(id)}/policy-violation`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  return readStandardResponse<{ id: string; status: "POLICY_VIOLATION"; searchable: false }>(response, "상품 정책 위반 결정", {
    suppressErrorModal: true,
    failureMessage: "정책 위반 결정을 처리하지 못했습니다. 다시 시도해 주세요.",
  });
}
