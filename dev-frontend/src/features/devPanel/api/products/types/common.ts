// src/features/devPanel/api/types/products/common.ts
export type FileMetaInput = {
  key: string;
  contentType: string;
  size: number;
};

export type ProductDetailsData = {
  id: string;
  name: string;
  description?: string | null;
  price?: number | null;
  quantity?: number | null;
  status?: string | null;
  coverImageUrl?: string | null;
  imageUrls?: string[];
  certificateUrls?: string[];
  coverImageKey?: string | null;
  imageKeyList?: string[];
  certificateKeyList?: string[];
  createdAt?: number;
  updatedAt?: number;
  certVisibility?: boolean;
  ownerNickname?: string;
};
