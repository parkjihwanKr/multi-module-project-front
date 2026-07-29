import { API_GATEWAY } from "../../auth/api/authConfig";
import { readStandardResponse } from "../../auth/api/standardResponse";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { ProductCategoryCode, ProductColorCode, ProductSizeCode, ProductTagCode } from "../constants/types";

export type CreateProductDraftRequest = {
  productId: string;
  category?: ProductCategoryCode;
  certificateKeyList?: string[];
  color?: ProductColorCode;
  coverImageKey?: string;
  description?: string;
  imageKeyList?: string[];
  isCertificateVisible: boolean;
  name?: string;
  price?: string;
  productTags: ProductTagCode[];
  quantity?: number;
  saleStartAt: string;
  saleEndAt: string;
  searchable: boolean;
  size?: ProductSizeCode;
  thumbnailProductImageKey?: string;
};

export type CreateProductDraftResponse = {
  availableQty: number;
  certVisibility: boolean;
  certificatesToString: string[];
  color?: string | null;
  coverImageKey?: string | null;
  createdAt?: string | null;
  categories?: string | null;
  description?: string | null;
  id: string;
  imageKeyList: string[];
  imageListToString: string[];
  message?: string | null;
  name?: string | null;
  ownerNickname?: string | null;
  price?: string | null;
  productTags: string[];
  reservedQty: number;
  searchable: boolean;
  searchBoostScore?: number | null;
  size?: string | null;
  totalQty: number;
};

export async function createProductDraft(
  accessToken: string,
  request: CreateProductDraftRequest,
): Promise<CreateProductDraftResponse> {
  const response = await fetch(new URL("/v1/products/drafts", API_GATEWAY), {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return readStandardResponse<CreateProductDraftResponse>(response, "Create product draft");
}
