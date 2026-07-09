import { API_GATEWAY } from "../../auth/api/authConfig";
import { HttpError } from "../../auth/api/HttpError";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import type { ProductCategoryCode, ProductColorCode, ProductSizeCode, ProductTagCode } from "../constants/types";

export type CreateProductDraftRequest = {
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
  searchable: boolean;
  size?: ProductSizeCode;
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

  if (!response.ok) {
    throw new HttpError(`Create product draft failed: ${response.status} ${response.statusText}`, response.status);
  }

  const payload = (await response.json()) as StandardResponse<CreateProductDraftResponse>;
  const data = unwrapStandardResponse(payload);

  if (!data) {
    throw new Error("Create product draft failed: invalid response");
  }

  return data;
}

function unwrapStandardResponse<T>(payload: StandardResponse<T> | StandardResponse<StandardResponse<T>>): T | null {
  if (!payload.ok || !payload.data) {
    return null;
  }

  const nested = payload.data as T | StandardResponse<T>;
  if (isStandardResponse(nested)) {
    return nested.ok ? nested.data : null;
  }

  return nested;
}

function isStandardResponse<T>(value: T | StandardResponse<T>): value is StandardResponse<T> {
  return Boolean(
    value &&
      typeof value === "object" &&
      "ok" in value &&
      "statusCode" in value &&
      "data" in value,
  );
}
