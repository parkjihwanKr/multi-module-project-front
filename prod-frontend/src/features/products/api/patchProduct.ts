import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type {
  ProductCategoryCode,
  ProductColorCode,
  ProductSizeCode,
  ProductTagCode,
  ProductTags,
  ProductTypeCode,
} from "../constants/types";

export type PatchProductRequest = {
  category?: ProductCategoryCode;
  certificateKeyList?: string[];
  color?: ProductColorCode[];
  coverImageKey?: string;
  description?: string;
  imageKeyList?: string[];
  isCertVisibility?: boolean;
  name?: string;
  price?: string;
  productTags?: ProductTagCode[];
  quantity?: number;
  searchable?: boolean;
  searchBoostScore?: number;
  saleEndAt?: string;
  saleStartAt?: string;
  size?: ProductSizeCode[];
  type?: ProductTypeCode;
};

export type PatchProductResponse = {
  id?: string;
  name?: string;
  title?: string;
};

export async function patchProduct(
  accessToken: string,
  productId: string,
  request: PatchProductRequest,
): Promise<PatchProductResponse> {
  const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}`, API_GATEWAY), {
    method: "PATCH",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return readStandardResponse<PatchProductResponse>(response, "Patch product request", { showSuccess: true });
}
