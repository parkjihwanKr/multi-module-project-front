import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { ProductDetailsApiResponse, ProductStockVariant } from "../../products/api/productDetails";

export async function getTimeSaleProductStock(productId: string, accessToken: string): Promise<ProductStockVariant[]> {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}`, API_GATEWAY), {
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
  });
  const product = await readStandardResponse<ProductDetailsApiResponse>(response, "Time sale product stock", {
    showSuccess: false, suppressErrorModal: true,
  });
  if (product.id !== productId) throw new Error("선택한 상품과 재고 정보가 일치하지 않습니다.");
  return (product.variants ?? []).filter((variant) => variant.inventoryId && variant.color && variant.size
    && Number.isSafeInteger(variant.availableQty) && variant.availableQty >= 0);
}
