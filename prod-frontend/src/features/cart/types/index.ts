export type CartItem = {
  id: string;
  productId: string;
  name: string;
  option: string;
  quantity: number;
  price: number;
  imageUrl?: string;
  updatedAt: string;
};

export type CartItemType = "PRODUCT" | "MEME-EMOJI" | "EMOJI";

export type CartApiItem = {
  id: string;
  itemType: CartItemType;
  itemId: string;
  title: string;
  thumbnailImageKey: string | null;
  unitPrice: string;
  selected: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CartPageResult<T> = {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type CreateCartItemRequest = {
  itemType: CartItemType;
  itemId: string;
};
