import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import type { StandardResponse } from "../../auth/types";
import { products } from "../constants/mockProducts";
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
  color?: ProductColorCode;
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
  size?: ProductSizeCode;
  type?: ProductTypeCode;
};

export type PatchProductResponse = {
  id?: string;
  name?: string;
  title?: string;
};

export async function patchProduct(productId: string, request: PatchProductRequest): Promise<PatchProductResponse> {
  try {
    const response = await fetch(new URL(`/v1/products/${encodeURIComponent(productId)}`, API_GATEWAY), {
      method: "PATCH",
      credentials: REQUEST_CREDENTIALS.INCLUDE,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Patch product request failed: ${response.status}`);
    }

    const payload = (await response.json()) as StandardResponse<PatchProductResponse>;

    if (!payload.ok || !payload.data) {
      throw new Error("Patch product request failed: invalid response");
    }

    return payload.data;
  } catch {
    const product = products.find((item) => item.id === productId);

    if (!product) {
      throw new Error("Product not found");
    }

    if (request.name) product.title = request.name;
    if (request.category) product.category = request.category;
    if (request.color) product.color = request.color;
    if (request.size) product.size = request.size;
    if (request.type && request.type !== "ALL") product.type = request.type;
    if (request.productTags?.length) {
      product.tags = toProductTags(request.productTags);
      product.tag = `#${product.tags[0]}`;
    }
    if (request.coverImageKey) product.imageLabel = request.coverImageKey;

    return { id: product.id, name: product.title, title: product.title };
  }
}

function toProductTags(tags: ProductTagCode[]): ProductTags {
  const [first, second, third] = tags;

  if (!first) {
    return ["DAILY"];
  }

  if (third) {
    return [first, second ?? first, third];
  }

  if (second) {
    return [first, second];
  }

  return [first];
}
