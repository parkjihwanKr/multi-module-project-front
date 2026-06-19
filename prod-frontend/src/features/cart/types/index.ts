export type CartItem = {
  id: string;
  productId: string;
  name: string;
  option: string;
  quantity: number;
  price: number;
  updatedAt: string;
};

export type CartItemType = "PRODUCT" | "MEME-EMOJI" | "EMOJI";

export type CartApiItem = {
  id: string;
  userSub: string;
  itemType: CartItemType;
  itemId: string;
  title: string;
  thumbnailImageKey: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  selected: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CartPageResult<T> = {
  items: T[];
  nextCursor: string | null;
  hasNext: boolean;
};

export type CreateCartItemRequest = {
  itemType: CartItemType;
  itemId: string;
  quantity: number;
};

export type PatchCartItemQuantityRequest = {
  quantity: number;
};
