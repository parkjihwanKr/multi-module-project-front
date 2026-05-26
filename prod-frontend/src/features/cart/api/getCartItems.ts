import type { CartItem } from "../types";

const cartItems: CartItem[] = [
  {
    id: 1,
    name: "출근 싫어 고양이 티셔츠",
    option: "XL / 크림",
    quantity: 1,
    price: 24900,
  },
  {
    id: 2,
    name: "월급 들어와 밈모지 스티커팩",
    option: "12종 세트",
    quantity: 2,
    price: 6900,
  },
  {
    id: 3,
    name: "웃참 실패 머그컵",
    option: "오렌지",
    quantity: 1,
    price: 12900,
  },
];

export async function getCartItems(): Promise<CartItem[]> {
  return cartItems;
}
